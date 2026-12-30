import "../../components/notice-board.css";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import NoticeBoard, { type PublicNotice } from "../../components/NoticeBoard";

export const dynamic = "force-dynamic";

type NoticeRecord = {
  id: string;
  title: string;
  payload: {
    document_no?: string | null;
    subject?: string | null;
    issue_date?: string | null;
  } | null;
};

export default async function NoticesPage() {
  const configured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
  if (!configured) {
    return <NoticeBoard notices={[]} setupMessage="Preview-তে Supabase URL ও publishable/anon key configure করা নেই। সেটআপ সম্পন্ন না হওয়া পর্যন্ত নোটিশ ডেটা দেখানো যাচ্ছে না।" />;
  }

  const supabase = await createSupabaseServerClient();
  const { data: institute, error: instituteError } = await supabase
    .from("erp_institutes")
    .select("id")
    .eq("slug", "sttc-rangpur")
    .maybeSingle();

  if (instituteError || !institute) {
    return <NoticeBoard notices={[]} setupMessage="STTC database connection বা public institute read policy পাওয়া যায়নি। Supabase migration ও Preview environment যাচাই করুন।" />;
  }

  const { data, error } = await supabase
    .from("erp_records")
    .select("id,title,payload,created_at")
    .eq("institute_id", institute.id)
    .eq("module_key", "documents")
    .eq("status", "active")
    .is("archived_at", null)
    .contains("payload", { document_type: "Notice", status: "Issued" })
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return <NoticeBoard notices={[]} setupMessage="নোটিশ লোড করা যায়নি। Public issued-notice RLS policy ও database grants যাচাই করুন।" />;
  }

  const notices = ((data ?? []) as NoticeRecord[]).map((row) => ({
    id: row.id,
    title: row.title,
    document_no: row.payload?.document_no ?? null,
    subject: row.payload?.subject ?? null,
    issue_date: row.payload?.issue_date ?? null,
  })) as PublicNotice[];

  notices.sort((a, b) => (b.issue_date ?? "").localeCompare(a.issue_date ?? ""));
  return <NoticeBoard notices={notices} />;
}
