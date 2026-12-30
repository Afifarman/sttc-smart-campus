import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateImportRows } from "@/lib/results/import-validation";
import { ImportFileError, parseResultsImportFile } from "@/lib/results/file-parser";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_ROWS = 5000;
const ADMIN_ROLES = ["super_admin", "institute_admin"];
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });

async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return { ok: false as const, status: 401, message: "অনুগ্রহ করে ERP Staff Login করুন।" };
  const { data: roles, error: roleError } = await supabase.from("erp_user_roles").select("role_key")
    .eq("user_id", user.id).eq("is_active", true).in("role_key", ADMIN_ROLES);
  if (roleError || !roles?.length) return { ok: false as const, status: 403, message: "শুধু STTC Institute Admin বা Super Admin ফলাফল পরিচালনা করতে পারবেন।" };
  return { ok: true as const, user };
}

function database() {
  const url = process.env.RESULTS_ADMIN_DATABASE_URL;
  if (!url) throw new Error("Preview admin database connection is not configured.");
  return neon(url);
}

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return json({ success: false, message: auth.message }, auth.status);
  const batchId = request.nextUrl.searchParams.get("batchId");
  try {
    const sql = database();
    if (batchId) {
      if (!/^[0-9a-f-]{36}$/i.test(batchId)) return json({ success: false, message: "সঠিক Batch ID দিন।" }, 422);
      const [batches, rows] = await Promise.all([
        sql`SELECT b.*,(SELECT count(*)::int FROM public.result_import_rows r WHERE r.batch_id=b.id AND r.status='approved') AS approved_rows,(SELECT count(*)::int FROM public.result_import_rows r WHERE r.batch_id=b.id AND r.status='published') AS published_rows FROM public.result_import_batches b WHERE b.id=${batchId} LIMIT 1`,
        sql`SELECT row_number,registration_number,full_name,exam_name,exam_year,course_name,batch_name,grade,gpa,outcome,certificate_number,validation_errors,status FROM public.result_import_rows WHERE batch_id=${batchId} ORDER BY row_number LIMIT ${MAX_ROWS}`
      ]);
      if (!batches.length) return json({ success: false, message: "Import Batch পাওয়া যায়নি।" }, 404);
      return json({ success: true, data: { batch: batches[0], rows } });
    }
    const batches = await sql`SELECT b.*,(SELECT count(*)::int FROM public.result_import_rows r WHERE r.batch_id=b.id AND r.status='approved') AS approved_rows,(SELECT count(*)::int FROM public.result_import_rows r WHERE r.batch_id=b.id AND r.status='published') AS published_rows FROM public.result_import_batches b ORDER BY b.created_at DESC LIMIT 30`;
    return json({ success: true, data: { batches } });
  } catch {
    return json({ success: false, message: "Import history পড়া যায়নি। Preview database configuration যাচাই করুন।" }, 500);
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return json({ success: false, message: auth.message }, auth.status);
  try {
    const sql = database();
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      if (!(file instanceof File)) return json({ success: false, message: "Excel/CSV ফাইল নির্বাচন করুন।" }, 422);
      if (file.size > MAX_BYTES) return json({ success: false, message: "ফাইল খালি অথবা ৪ MB সীমার বেশি।" }, 422);
      const parsedRows = await parseResultsImportFile(file.name, Buffer.from(await file.arrayBuffer()));
      const rows = validateImportRows(parsedRows);
      const regs = [...new Set(rows.map(row => row.registrationNumber).filter(Boolean))];
      if (regs.length) {
        const registrationJson = JSON.stringify(regs);
        const existingStudents = await sql`SELECT registration_number,full_name FROM public.result_students WHERE upper(registration_number) = ANY(ARRAY(SELECT jsonb_array_elements_text(${registrationJson}::jsonb)))`;
        const existingResults = await sql`SELECT s.registration_number,r.exam_name,r.exam_year FROM public.results r JOIN public.result_students s ON s.id=r.student_id WHERE upper(s.registration_number) = ANY(ARRAY(SELECT jsonb_array_elements_text(${registrationJson}::jsonb)))`;
        const certificateNumbers = [...new Set(rows.map(row => row.certificateNumber).filter((value): value is string => Boolean(value)))];
        const certificateJson = JSON.stringify(certificateNumbers.map(value => value.toLowerCase()));
        const existingCertificates = certificateNumbers.length
          ? await sql`SELECT certificate_number FROM public.results WHERE lower(certificate_number) = ANY(ARRAY(SELECT jsonb_array_elements_text(${certificateJson}::jsonb)))`
          : [];
        const certificateSet = new Set(existingCertificates.map(row => String(row.certificate_number).toLowerCase()));
        const names = new Map(existingStudents.map(row => [String(row.registration_number).toUpperCase(), String(row.full_name).toLowerCase()]));
        const keys = new Set(existingResults.map(row => [String(row.registration_number).toUpperCase(), String(row.exam_name).toLowerCase(), Number(row.exam_year)].join("|")));
        for (const row of rows) {
          if (row.validationErrors.length) continue;
          const oldName = names.get(row.registrationNumber);
          if (oldName && oldName !== row.fullName.toLowerCase()) row.validationErrors.push("এই Registration Number-এর বিদ্যমান Student Name-এর সঙ্গে মিল নেই।");
          if (keys.has([row.registrationNumber, row.examName.toLowerCase(), row.examYear].join("|"))) row.validationErrors.push("এই শিক্ষার্থী ও পরীক্ষার ফলাফল Database-এ আগে থেকেই আছে।");
          if (row.certificateNumber && certificateSet.has(row.certificateNumber.toLowerCase())) row.validationErrors.push("এই Certificate Number Database-এ আগে থেকেই আছে।");
          if (row.validationErrors.length) row.status = "invalid";
        }
      }

      const valid = rows.filter(row => row.status === "pending_review").length;
      const invalid = rows.length - valid;
      const data = rows.map(row => ({
        row_number: row.rowNumber,
        registration_number: row.registrationNumber,
        full_name: row.fullName,
        exam_name: row.examName,
        exam_year: row.examYear,
        course_name: row.courseName,
        batch_name: row.batchName,
        grade: row.grade,
        gpa: row.gpa,
        outcome: row.outcome,
        certificate_number: row.certificateNumber,
        validation_errors: JSON.stringify(row.validationErrors),
        status: row.status,
      }));
      const [batch] = await sql`
        WITH new_batch AS (
          INSERT INTO public.result_import_batches(source_filename,uploaded_by,uploaded_by_email,status,total_rows,valid_rows,invalid_rows)
          VALUES(${file.name.slice(0, 255)},${auth.user.id},${auth.user.email ?? null},'review_required',${rows.length},${valid},${invalid})
          RETURNING id
        ),
        inserted_rows AS (
          INSERT INTO public.result_import_rows(batch_id,row_number,registration_number,full_name,exam_name,exam_year,course_name,batch_name,grade,gpa,outcome,certificate_number,validation_errors,status)
          SELECT b.id,x.row_number,x.registration_number,x.full_name,x.exam_name,x.exam_year,x.course_name,x.batch_name,x.grade,x.gpa,x.outcome,x.certificate_number,x.validation_errors::jsonb,x.status
          FROM new_batch b
          CROSS JOIN jsonb_to_recordset(${JSON.stringify(data)}::jsonb) AS x(row_number integer,registration_number text,full_name text,exam_name text,exam_year integer,course_name text,batch_name text,grade text,gpa numeric,outcome text,certificate_number text,validation_errors text,status text)
          RETURNING batch_id
        ),
        audit_entry AS (
          INSERT INTO public.result_audit_log(batch_id,actor_id,actor_email,action,details)
          SELECT b.id,${auth.user.id},${auth.user.email ?? null},'IMPORT',${JSON.stringify({ filename: file.name, totalRows: rows.length, validRows: valid, invalidRows: invalid })}::jsonb
          FROM new_batch b
          RETURNING batch_id
        )
        SELECT id FROM new_batch
      `;
      const id = String(batch.id);
      return json({ success: true, data: { batchId: id, totalRows: rows.length, validRows: valid, invalidRows: invalid } }, 201);
    }

    const body = await request.json() as { action?: string; batchId?: string; reason?: string };
    const { action, batchId } = body;
    if (!batchId || !/^[0-9a-f-]{36}$/i.test(batchId)) return json({ success: false, message: "সঠিক Import Batch নির্বাচন করুন।" }, 422);
    const [batch] = await sql`SELECT * FROM public.result_import_batches WHERE id=${batchId} LIMIT 1`;
    if (!batch) return json({ success: false, message: "Import Batch পাওয়া যায়নি।" }, 404);

    if (action === "approve") {
      if (batch.status !== "review_required" || Number(batch.invalid_rows) !== 0 || Number(batch.valid_rows) !== Number(batch.total_rows) || Number(batch.total_rows) === 0) {
        return json({ success: false, message: "সব row বৈধ হতে হবে। Invalid row সংশোধন করে নতুন ফাইল Import করুন।" }, 409);
      }
      await sql`SELECT private.approve_result_import_batch(${batchId}::uuid,${auth.user.id},${auth.user.email ?? ""}) AS approved_count`;
      return json({ success: true, message: "Import Batch অনুমোদিত হয়েছে। Publish করার আগে আবার যাচাই করুন।" });
    }
    if (action === "reject") {
      if (["published", "rejected"].includes(String(batch.status))) return json({ success: false, message: "এই Batch আর Reject করা যাবে না।" }, 409);
      const reason = String(body.reason ?? "").trim().slice(0, 500);
      await sql`UPDATE public.result_import_rows SET status='rejected' WHERE batch_id=${batchId} AND status <> 'published'`;
      await sql`UPDATE public.result_import_batches SET status='rejected',reviewed_at=now() WHERE id=${batchId}`;
      await sql`INSERT INTO public.result_audit_log(batch_id,actor_id,actor_email,action,details) VALUES(${batchId}::uuid,${auth.user.id},${auth.user.email ?? null},'REJECT',${JSON.stringify({ reason })}::jsonb)`;
      return json({ success: true, message: "Import Batch Reject করা হয়েছে।" });
    }
    if (action === "publish") {
      if (batch.status !== "approved") return json({ success: false, message: "শুধু Approved Batch Publish করা যাবে।" }, 409);
      const [published] = await sql`SELECT private.publish_result_import_batch(${batchId}::uuid,${auth.user.id},${auth.user.email ?? ""}) AS published_count`;
      return json({ success: true, message: "অনুমোদিত ফলাফল Public Result Portal-এ প্রকাশিত হয়েছে।", data: { publishedRows: Number(published.published_count) } });
    }
    return json({ success: false, message: "অজানা action।" }, 422);
  } catch (error) {
    if (error instanceof ImportFileError) return json({ success: false, message: error.message }, 422);
    return json({ success: false, message: "ফলাফল পরিচালনায় সমস্যা হয়েছে। ফাইল, role ও Preview database configuration যাচাই করুন।" }, 500);
  }
}
