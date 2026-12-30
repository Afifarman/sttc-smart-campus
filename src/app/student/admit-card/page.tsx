import Link from "next/link";
import { getStudentPortalData } from "../../../lib/student-portal";

export const metadata = { title: "Student Admit Card" };
export const dynamic = "force-dynamic";

export default async function StudentAdmitCardPage() {
  const { supabase, user, traineeId, profile, accessReady } = await getStudentPortalData();
  const { data: assessments } = await supabase
    .from("erp_records")
    .select("id,title,payload,status")
    .eq("module_key", "nsda")
    .eq("subject_user_id", user.id)
    .is("archived_at", null)
    .in("status", ["approved", "active"])
    .order("created_at", { ascending: false })
    .limit(1);
  const assessment = assessments?.[0];
  const studentData = (profile?.payload ?? {}) as Record<string, unknown>;
  const details = (assessment?.payload ?? {}) as Record<string, unknown>;
  const value = (key: string, fallback: string) => {
    const item = details[key];
    return typeof item === "string" && item.trim() ? item : fallback;
  };

  return <main className="sp-app-shell">
    <aside className="sp-sidebar">
      <Link className="sp-brand" href="/"><span className="sp-brand-mark">S</span><span>STTC <small>SMART CAMPUS</small></span></Link>
      <div className="sp-side-caption">STUDENT WORKSPACE</div>
      <Link href="/student/dashboard">⌂ ড্যাশবোর্ড</Link>
      <Link className="active" href="/student/admit-card">▣ অ্যাডমিট কার্ড</Link>
      <Link href="/contact">সহায়তা / যোগাযোগ</Link>
      <Link className="sp-back-home" href="/">← মূল ওয়েবসাইট</Link>
    </aside>
    <section className="sp-main">
      <header className="sp-topbar"><div><span className="sp-mobile-brand">STTC</span><span className="sp-breadcrumb">Student Portal / <b>Admit Card</b></span></div><span className="sp-demo-pill">AUTHENTICATED</span></header>
      <div className="sp-content">
        <div className="sp-welcome"><div><span className="sp-kicker">DIGITAL STUDENT DOCUMENT</span><h1>QR Admit Card</h1><p>শুধুমাত্র প্রতিষ্ঠান কর্তৃক অনুমোদিত প্রবেশপত্র এখানে দেখানো হবে।</p></div></div>
        {!accessReady || !profile ? <article className="sp-panel"><h2>প্রোফাইল যাচাই অপেক্ষমাণ</h2><p>আপনার Trainee ID এবং শিক্ষার্থী প্রোফাইল অফিস থেকে সংযুক্ত হওয়ার পর প্রবেশপত্র দেখা যাবে।</p></article> : !assessment ? <article className="sp-panel"><h2>এখনো কোনো Admit Card প্রকাশিত হয়নি</h2><p>আপনার Trainee ID: <b>{traineeId}</b></p><p>পরীক্ষা/মূল্যায়নের প্রবেশপত্র প্রতিষ্ঠান অনুমোদন করে প্রকাশ করলে এখানে দেখা যাবে।</p><p>কোনো নমুনা QR বা কাল্পনিক পরীক্ষার তথ্যকে বৈধ প্রবেশপত্র হিসেবে দেখানো হচ্ছে না।</p></article> : <article className="sp-admit-card">
          <div className="sp-admit-head"><div className="sp-admit-seal">S</div><div><b>SUCCESS TECHNICAL TRAINING CENTER</b><span>সাকসেস টেকনিক্যাল ট্রেনিং সেন্টার · রংপুর</span><small>STUDENT ASSESSMENT / ADMIT CARD</small></div><span className="sp-preview-stamp">APPROVED</span></div>
          <div className="sp-admit-title">পরীক্ষার প্রবেশপত্র <small>ADMIT CARD</small></div>
          <div className="sp-admit-body"><div className="sp-admit-details">
            <div><small>TRAINEE NAME</small><b>{String(studentData.full_name ?? profile.title)}</b></div>
            <div><small>TRAINEE ID</small><b>{traineeId}</b></div>
            <div><small>TRADE / COURSE</small><b>{String(studentData.course ?? "তথ্য অপেক্ষমাণ")}</b></div>
            <div><small>ASSESSMENT</small><b>{value("assessment_name", assessment.title)}</b></div>
            <div><small>ASSESSMENT DATE</small><b>{value("assessment_date", "প্রকাশিত হয়নি")}</b></div>
            <div><small>VENUE</small><b>{value("venue", "STTC, Rangpur")}</b></div>
          </div></div>
          <div className="sp-admit-footer"><span>এই প্রবেশপত্রের তথ্য STTC ERP থেকে এসেছে।</span><span>Status: {assessment.status}</span></div>
        </article>}
        <Link href="/student/dashboard">← ড্যাশবোর্ডে ফিরে যান</Link>
      </div>
    </section>
  </main>;
}
