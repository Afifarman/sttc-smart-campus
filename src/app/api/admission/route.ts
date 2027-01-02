import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { isAdmissionHoneypotFilled, parseAdmissionPayload } from "@/lib/admission-validation";

export const runtime = "nodejs";

const MAX_ADMISSION_BODY_BYTES = 16 * 1024;

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return Response.json({ ok: false, error: "আবেদন JSON ফরম্যাটে পাঠান।" }, { status: 415 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_ADMISSION_BODY_BYTES) {
    return Response.json({ ok: false, error: "আবেদনের তথ্যের আকার বেশি।" }, { status: 413 });
  }

  let body: unknown;
  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_ADMISSION_BODY_BYTES) {
      return Response.json({ ok: false, error: "আবেদনের তথ্যের আকার বেশি।" }, { status: 413 });
    }
    body = JSON.parse(rawBody);
  } catch {
    return Response.json({ ok: false, error: "সঠিক JSON আবেদন পাঠান।" }, { status: 400 });
  }

  if (isAdmissionHoneypotFilled(body)) {
    return Response.json({ ok: true }, { status: 202 });
  }

  let application;
  try {
    application = parseAdmissionPayload(body);
  } catch (error) {
    return Response.json({
      ok: false,
      error: error instanceof Error ? error.message : "আবেদনের তথ্য যাচাই করা যায়নি।"
    }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return Response.json({ ok: false, error: "ভর্তি সেবা সাময়িকভাবে প্রস্তুত নয়। পরে আবার চেষ্টা করুন।" }, { status: 503 });
  }

  // Keep the application-code year aligned with the database submission_day (Asia/Dhaka), including year-boundary submissions.
  const dhakaYear = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric" }).format(new Date());
  const applicationCode = "STTC-" + dhakaYear + "-" + randomUUID().slice(0, 8).toUpperCase();

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });

    const { error: insertError } = await supabase.from("admission_applications").insert({
      application_code: applicationCode,
      full_name: application.fullName,
      phone: application.phone,
      email: application.email,
      course_name: application.courseName,
      preferred_batch: application.preferredBatch,
      education_level: application.educationLevel,
      consent: true
    });

    if (insertError) {
      if (insertError.code === "23505") {
        return Response.json({ ok: false, error: "এই মোবাইল নম্বর থেকে আজ এই কোর্সে আবেদন জমা হয়েছে।" }, { status: 409 });
      }
      console.error("[admission] application insert failed", insertError.code ?? "unknown");
      return Response.json({ ok: false, error: "আবেদন সংরক্ষণ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" }, { status: 503 });
    }
  } catch {
    console.error("[admission] database request failed");
    return Response.json({ ok: false, error: "ভর্তি সার্ভারে সাময়িক সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" }, { status: 503 });
  }

  let automationStatus: "sent" | "not_configured" | "failed" = "not_configured";
  const webhookUrl = process.env.N8N_ADMISSION_WEBHOOK_URL;
  const webhookSecret = process.env.N8N_ADMISSION_WEBHOOK_SECRET;

  if (webhookUrl && webhookSecret) {
    try {
      const parsedUrl = new URL(webhookUrl);
      if (parsedUrl.protocol !== "https:") throw new Error("Webhook must use HTTPS");
      const response = await fetch(parsedUrl, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-sttc-admission-secret": webhookSecret
        },
        body: JSON.stringify({
          event: "admission.application.submitted",
          applicationCode,
          submittedAt: new Date().toISOString(),
          ...application
        }),
        signal: AbortSignal.timeout(5000)
      });
      automationStatus = response.ok ? "sent" : "failed";
      if (!response.ok) console.error("[admission] n8n webhook returned", response.status);
    } catch {
      automationStatus = "failed";
      console.error("[admission] n8n webhook dispatch failed");
    }
  }

  return Response.json({ ok: true, applicationCode, automationStatus }, { status: 201 });
}
