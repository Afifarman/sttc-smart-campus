import "../../components/notice-board.css";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import NoticeBoard, { type PublicNotice } from "../../components/NoticeBoard";

export const dynamic = "force-dynamic";

export default async function NoticesPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!configured) {
    return <NoticeBoard notices={[]} setupMessage="Preview-তে Supabase URL ও anon/publishable key configure করা নেই। সেটআপ সম্পন্ন না হওয়া পর্যন্ত নোটিশ ডেটা দেখানো যাচ্ছে না।" />;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("get_public_sttc_notices");
  if (error) {
    return <NoticeBoard notices={[]} setupMessage="নোটিশ ডেটাবেস সংযোগ পাওয়া যায়নি। Public notice migration প্রয়োগ করা হয়েছে কি না যাচাই করুন।" />;
  }

  return <NoticeBoard notices={(data ?? []) as PublicNotice[]} />;
}
