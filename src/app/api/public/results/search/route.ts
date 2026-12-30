import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { getPublicResultsDatabaseConfig } from "@/lib/results/public-database";
import { validateResultSearchInput } from "@/lib/results/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 30;
const requestBuckets = new Map<string, { startedAt: number; count: number }>();

function json(body: unknown, status = 200, extraHeaders: HeadersInit = {}) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, max-age=0", ...extraHeaders }
  });
}

function isRateLimited(request: NextRequest) {
  const forwarded = request.headers.get("x-vercel-forwarded-for")
    ?? request.headers.get("x-forwarded-for")
    ?? "unknown";
  const key = forwarded.split(",")[0].trim() || "unknown";
  const now = Date.now();
  const current = requestBuckets.get(key);

  if (!current || now - current.startedAt >= WINDOW_MS) {
    requestBuckets.set(key, { startedAt: now, count: 1 });
    return false;
  }

  current.count += 1;
  return current.count > MAX_REQUESTS_PER_WINDOW;
}

export async function POST(request: NextRequest) {
  if (isRateLimited(request)) {
    return json(
      { success: false, code: "RATE_LIMITED", message: "অনেকবার অনুসন্ধান করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" },
      429,
      { "Retry-After": "60" }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 2048) {
    return json({ success: false, code: "PAYLOAD_TOO_LARGE", message: "অনুসন্ধানের তথ্য সীমার বেশি।" }, 413);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, code: "INVALID_JSON", message: "অনুসন্ধানের অনুরোধটি পড়া যায়নি।" }, 400);
  }

  const validation = validateResultSearchInput(body);
  if (!validation.ok) {
    return json({ success: false, code: validation.code, message: validation.message }, 422);
  }

  const databaseConfig = getPublicResultsDatabaseConfig();
  if (databaseConfig.status !== "ready") {
    return json(
      {
        success: false,
        code: databaseConfig.status === "missing" ? "RESULT_SEARCH_UNAVAILABLE" : "RESULT_DATABASE_MISCONFIGURED",
        message: "অনলাইন ফলাফল অনুসন্ধান সাময়িকভাবে উপলভ্য নয়। অনুগ্রহ করে পরে আবার চেষ্টা করুন।"
      },
      503
    );
  }

  try {
    const sql = neon(databaseConfig.connectionString);
    const rows = await sql`
      SELECT
        s.full_name AS student_name,
        s.registration_number,
        r.exam_name,
        r.exam_year,
        r.course_name,
        r.batch_name,
        r.grade,
        r.gpa,
        r.outcome,
        r.certificate_number,
        r.published_at
      FROM public.results AS r
      INNER JOIN public.result_students AS s ON s.id = r.student_id
      WHERE upper(s.registration_number) = ${validation.value.registrationNumber}
        AND r.exam_year = ${validation.value.examYear}
        AND r.publication_status = 'published'
        AND r.published_at IS NOT NULL
      ORDER BY r.published_at DESC, r.created_at DESC
      LIMIT 10
    `;

    if (rows.length === 0) {
      // Do not reveal whether a draft or private record exists.
      return json({
        success: false,
        code: "RESULT_NOT_FOUND",
        message: "এই নম্বর ও বছরে কোনো প্রকাশিত ফলাফল পাওয়া যায়নি।"
      }, 404);
    }

    const results = rows.map((row) => ({
      studentName: row.student_name,
      registrationNumber: row.registration_number,
      examName: row.exam_name,
      examYear: Number(row.exam_year),
      courseName: row.course_name,
      batchName: row.batch_name,
      grade: row.grade,
      gpa: row.gpa === null ? null : Number(row.gpa),
      outcome: row.outcome,
      certificateNumber: row.certificate_number,
      publishedAt: row.published_at instanceof Date
        ? row.published_at.toISOString()
        : String(row.published_at)
    }));

    return json({ success: true, data: { results } });
  } catch {
    // Never return SQL errors, connection strings, or database metadata publicly.
    return json(
      { success: false, code: "RESULT_SEARCH_ERROR", message: "ফলাফল অনুসন্ধানে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
      500
    );
  }
}
