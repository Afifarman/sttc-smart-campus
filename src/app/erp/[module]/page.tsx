import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { archiveErpRecord, saveErpRecord } from "../actions";
import { erpModules, isErpModule } from "../module-config";
import "../crud.css";

export const dynamic = "force-dynamic";

type RecordRow = { id: string; title: string; payload: Record<string, string | number | null>; status: string; created_at: string; updated_at: string };

export default async function ErpModulePage({ params, searchParams }: { params: Promise<{ module: string }>; searchParams: Promise<{ saved?: string; archived?: string }> }) {
  const { module } = await params;
  const query = await searchParams;
  if (!isErpModule(module)) notFound();
  const config = erpModules[module];
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return <main className="erp-crud-shell"><section className="erp-empty-access"><h1>Preview setup required</h1><p>CRUD চালুর আগে Vercel Preview environment-এ Supabase URL ও publishable/anon key যোগ করতে হবে।</p><Link href="/erp/workspace">Workspace</Link></section></main>;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/erp/login?next=/erp/${module}`);
  const { data: memberships } = await supabase.from("erp_user_roles").select("id").eq("user_id", user.id).eq("is_active", true).limit(1);
  if (!memberships?.length) redirect("/erp/workspace");
  const { data, error } = await supabase.from("erp_records").select("id,title,payload,status,created_at,updated_at").eq("module_key", module).is("archived_at", null).order("updated_at", { ascending: false }).limit(200);
  if (error) return <main className="erp-crud-shell"><p className="erp-form-error">ডেটা লোড করা যায়নি: {error.message}</p><Link href="/erp/workspace">Workspace</Link></main>;
  const records = (data ?? []) as RecordRow[];
  return <main className="erp-crud-shell">
    <header className="erp-crud-header"><div><Link href="/erp/workspace">← All modules</Link><span className="erp-auth-kicker">PHASE 3 · {module.toUpperCase()}</span><h1>{config.title}</h1><p>{config.english} · Signed in as {user.email}</p></div><Link className="erp-secondary-button" href="/erp">Overview</Link></header>
    {query.saved && <p className="erp-success" role="status">রেকর্ড সংরক্ষণ হয়েছে।</p>}
    {query.archived && <p className="erp-success" role="status">রেকর্ড archive করা হয়েছে।</p>}
    <p className="erp-module-description">{config.description}</p>
    <div className="erp-crud-layout">
      <section className="erp-crud-panel"><h2>নতুন রেকর্ড যোগ করুন</h2><form action={saveErpRecord} className="erp-record-form">
        <input type="hidden" name="module" value={module} />
        <label>রেকর্ডের শিরোনাম *<input name="title" required maxLength={160} placeholder="রেকর্ডের নাম" /></label>
        {config.fields.map((field) => <label key={field.key}>{field.label}{field.required ? " *" : ""}{field.type === "textarea" ? <textarea name={field.key} required={field.required} rows={3} /> : field.options ? <select name={field.key} required={field.required}><option value="">নির্বাচন করুন</option>{field.options.map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input name={field.key} type={field.type ?? "text"} required={field.required} min={field.type === "number" ? "0" : undefined} step={field.type === "number" ? "any" : undefined} />}</label>)}
        <label>Record status<select name="record_status"><option value="active">Active</option><option value="draft">Draft</option><option value="pending">Pending review</option></select></label>
        <button type="submit">Save record</button>
      </form></section>
      <section className="erp-crud-panel"><div className="erp-record-heading"><div><h2>রেকর্ড তালিকা</h2><p>{records.length}টি active record · সর্বোচ্চ ২০০টি</p></div></div>
        {records.length === 0 ? <div className="erp-record-empty">এখনো কোনো রেকর্ড নেই। বাম পাশের ফর্ম থেকে প্রথম রেকর্ড যোগ করুন।</div> : <div className="erp-record-list">{records.map((record) => <article className="erp-record-item" key={record.id}><div className="erp-record-top"><div><h3>{record.title}</h3><small>{new Date(record.updated_at).toLocaleString("en-GB")}</small></div><span>{record.status}</span></div>
          <dl>{config.fields.map((field) => <div key={field.key}><dt>{field.label}</dt><dd>{record.payload?.[field.key] == null || record.payload[field.key] === "" ? "—" : String(record.payload[field.key])}</dd></div>)}</dl>
          <details className="erp-edit-details"><summary>Edit record</summary><form action={saveErpRecord} className="erp-record-form erp-edit-form"><input type="hidden" name="module" value={module} /><input type="hidden" name="id" value={record.id} /><label>রেকর্ডের শিরোনাম *<input name="title" defaultValue={record.title} required maxLength={160} /></label>
            {config.fields.map((field) => <label key={field.key}>{field.label}{field.required ? " *" : ""}{field.type === "textarea" ? <textarea name={field.key} defaultValue={String(record.payload?.[field.key] ?? "")} required={field.required} rows={3} /> : field.options ? <select name={field.key} defaultValue={String(record.payload?.[field.key] ?? "")} required={field.required}><option value="">নির্বাচন করুন</option>{field.options.map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input name={field.key} type={field.type ?? "text"} defaultValue={String(record.payload?.[field.key] ?? "")} required={field.required} min={field.type === "number" ? "0" : undefined} step={field.type === "number" ? "any" : undefined} />}</label>)}
            <label>Record status<select name="record_status" defaultValue={record.status}><option value="active">Active</option><option value="draft">Draft</option><option value="pending">Pending review</option></select></label><button type="submit">Update record</button></form>
            <form action={archiveErpRecord} className="erp-archive-form"><input type="hidden" name="module" value={module} /><input type="hidden" name="id" value={record.id} /><label className="erp-archive-confirm"><input type="checkbox" name="confirm_archive" value="yes" required /> আমি নিশ্চিত, এই রেকর্ডটি archive করতে চাই।</label><button type="submit" className="erp-danger-button">Archive / Delete</button><small>Soft-delete: record and audit history remain preserved; hard delete is disabled.</small></form>
          </details></article>)}</div>}
      </section>
    </div>
    <footer className="erp-crud-footer">STTC SMART CAMPUS · ROLE-BASED ACCESS · ROW LEVEL SECURITY · AUDIT TRAIL</footer>
  </main>;
}
