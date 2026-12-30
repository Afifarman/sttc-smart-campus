import "../../components/notice-board.css";
import { createSupabaseServerClient } from "../../lib/supabase/server";
import NoticeBoard, { type PublicNotice } from "../../components/NoticeBoard";

export const dynamic = "force-dynamic";

export default async function NoticesPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!configured) {
    return <main className="notice-shell"><section className="notice-empty"><h1>নোটিশ বোর্ড প্রস্তুত নয়</h1><p>Preview environment-এ Supabase URL ও anon/publishable key configure করতে হবে।</p></section></main>;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("get_public_sttc_notices");
  if (error) {
    return <main className="notice-shell"><section className="notice-empty"><h1>নোটিশ লোড করা যায়নি</h1><p>Public notice database function/migration configure হয়েছে কি না যাচাই করুন।</p></section></main>;
  }

  return <NoticeBoard notices={(data ?? []) as PublicNotice[]} />;
}
