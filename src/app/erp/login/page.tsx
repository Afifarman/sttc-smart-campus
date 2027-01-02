import Link from "next/link";
import { signInErp } from "./actions";
import "../crud.css";

export const metadata = { title: "ERP Staff Login" };

export default async function ErpLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY));
  return <main className="erp-auth-shell">
    <form action={signInErp} className="erp-auth-card">
      <Link href="/erp" className="erp-auth-back">← STTC ERP</Link>
      <span className="erp-auth-kicker">STAFF ACCESS · SECURE SIGN IN</span>
      <h1>ERP Staff Login</h1>
      <p>অনুমোদিত STTC staff account দিয়ে প্রবেশ করুন।</p>
      {!configured && <div className="erp-form-error" role="alert">Preview environment-এ Supabase URL ও publishable/anon key সেট করা হয়নি।</div>}
      {params.error && <div className="erp-form-error" role="alert">{params.error === "missing" ? "Email ও password দিন।" : params.error === "unassigned" ? "Login সফল হলেও এই account-এ সক্রিয় ERP role নেই। Institute administrator-এর মাধ্যমে role অনুমোদন করান।" : params.error === "unavailable" ? "Preview Supabase সংযোগ পাওয়া যাচ্ছে না। Environment configuration যাচাই করুন।" : "Login ব্যর্থ হয়েছে। Account ও password যাচাই করুন।"}</div>}
      <label>Email<input type="email" name="email" autoComplete="username" required /></label>
      <label>Password<input type="password" name="password" autoComplete="current-password" required /></label>
      <button type="submit" disabled={!configured}>Sign in securely</button>
      <small>Public registration বন্ধ। অনুমোদিত administrator Supabase Auth-এ staff account তৈরি করবেন এবং আলাদা করে ERP role assign করবেন।</small>
    </form>
  </main>;
}
