import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { isFeedbackHoneypotFilled, parseFeedbackPayload } from "@/lib/feedback-validation";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 8 * 1024;

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return Response.json({ ok: false, error: "ফর্মটি JSON ফরম্যাটে পাঠান।" }, { status: 415 });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > MAX_BODY_BYTES) {
      return Response.json({ ok: false, error: "বার্তার আকার বেশি।" }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "ফর্মের তথ্য সঠিক নয়।" }, { status: 400 });
  }

  if (isFeedbackHoneypotFilled(body)) return Response.json({ ok: true }, { status: 202 });

  let feedback;
  try {
    feedback = parseFeedbackPayload(body);
  } catch (error) {
    return Response.json({
      ok: false,
      error: error instanceof Error ? error.message : "তথ্য যাচাই করা যায়নি।"
    }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return Response.json({ ok: false, error: "মতামত সেবা সাময়িকভাবে প্রস্তুত নয়। পরে আবার চেষ্টা করুন।" }, { status: 503 });
  }

  const submissionCode = "FDB-" + randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();
  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const { error } = await supabase.from("feedback_submissions").insert({
      submission_code: submissionCode,
      category: feedback.category,
      full_name: feedback.fullName,
      contact: feedback.contact,
      message: feedback.message,
      consent: true
    });
    if (error) {
      console.error("[feedback] insert failed", error.code ?? "unknown");
      return Response.json({ ok: false, error: "মতামত সংরক্ষণ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" }, { status: 503 });
    }
  } catch {
    console.error("[feedback] database request failed");
    return Response.json({ ok: false, error: "সার্ভারে সাময়িক সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" }, { status: 503 });
  }

  return Response.json({ ok: true, submissionCode }, { status: 201 });
}
