import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { erpModules, moduleKeys } from "../module-config";
import { signOutErp } from "../login/actions";
import "../crud.css";

export const metadata = { title: "Operational ERP Workspace" };
export const dynamic = "force-dynamic";

export default async function ErpWorkspacePage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) return <main className="erp-crud-shell"><section className="erp-empty-access"><h1>Preview setup required</h1><p>Vercel Preview environment-এ NEXT_PUBLIC_SUPABASE_URL এবং NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (অথবা legacy ANON_KEY) যোগ করার পর staff login চালু হবে। কোনো secret key প্রয়োজন নেই।</p><Link href="/erp">Back to overview</Link></section></main>;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/erp/login");
  const { data: assignments, error } = await supabase.from("erp_user_roles").select("id, role_key, institute_id").eq("user_id", user.id).eq("is_active", true);
  if (error || !assignments?.length) return <main className="erp-crud-shell"><section className="erp-empty-access"><h1>ERP access not assigned</h1><p>এই account-এ কোনো active STTC ERP role পাওয়া যায়নি। Institute administrator-এর সঙ্গে যোগাযোগ করুন।</p><form action={signOutErp}><button>Sign out</button></form></section></main>;
  const canManageResults = assignments.some((item) => ["super_admin", "institute_admin"].includes(item.role_key));
  return <main className="erp-crud-shell">
    <header className="erp-crud-header"><div><Link href="/erp">← Phase 3 overview</Link><h1>Operational ERP Workspace</h1><p>Signed in as {user.email} · {assignments.map((item) => item.role_key).join(", ")}</p></div><form action={signOutErp}><button className="erp-secondary-button">Sign out</button></form></header>
    <div className="erp-crud-alert"><strong>Live CRUD workspace:</strong> data is stored in STTC Supabase and protected by Row Level Security. Only synthetic/test data is permitted in Preview. Financial posting, payouts, NSDA submission and document signing are not enabled.</div>
    {canManageResults && <Link href="/erp/results" className="erp-workspace-card"><span>RS</span><div><h2>ফলাফল ব্যবস্থাপনা</h2><p>Admin Result Management · Import, Approve & Publish</p></div><b>Open →</b></Link>}
    <section className="erp-workspace-grid">{moduleKeys.map((key, index) => <Link href={`/erp/${key}`} className="erp-workspace-card" key={key}><span>{String(index + 1).padStart(2, "0")}</span><div><h2>{erpModules[key].title}</h2><p>{erpModules[key].english}</p></div><b>Open →</b></Link>)}</section>
  </main>;
}
