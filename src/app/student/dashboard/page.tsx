import Link from "next/link";
import { signOutStudent } from "../login/actions";
import { getStudentPortalData } from "../../../lib/student-portal";

export const metadata = { title: "Student Dashboard" };
export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const { user, traineeId, profile, accessReady } = await getStudentPortalData();
  const data = (profile?.payload ?? {}) as Record<string, unknown>;
  const display = (key: string, fallback: string) => {
    const value = data[key];
    return typeof value === "string" && value.trim() ? value : fallback;
  };

  return <main className="sp-app-shell">
    <aside className="sp-sidebar">
      <Link className="sp-brand" href="/"><span className="sp-brand-mark">S</span><span>STTC <small>SMART CAMPUS</small></span></Link>
      <div className="sp-side-caption">STUDENT WORKSPACE</div>
      <Link className="active" href="/student/dashboard">⌂ ড্যাশবোর্ড</Link>
      <Link href="/student/admit-card">▣ অ্যাডমিট কার্ড</Link>
      <Link href="/contact">সহায়তা / যোগাযোগ</Link>
      <form action={signOutStudent}><button className="sp-back-home" type="submit">লগআউট</button></form>
      <Link className="sp-back-home" href="/">← মূল ওয়েবসাইট</Link>
    </aside>
    <section className="sp-main">
      <header className="sp-topbar"><div><span className="sp-mobile-brand">STTC</span><span className="sp-breadcrumb">Student Portal / <b>Dashboard</b></span></div><span className="sp-demo-pill">AUTHENTICATED</span></header>
      <div className="sp-content">
        <div className="sp-welcome"><div><span className="sp-kicker">STUDENT OVERVIEW</span><h1>স্বাগতম, {profile ? display("full_name", profile.title) : "শিক্ষার্থী"} 👋</h1><p>আপনার অনুমোদিত শিক্ষার্থী অ্যাকাউন্টের তথ্য।</p></div><span className="sp-status">SECURE SESSION</span></div>
        <div className="sp-profile-banner"><div className="sp-avatar">S</div><div className="sp-profile-name"><h2>{profile ? display("full_name", profile.title) : "প্রোফাইল সংযোগ অপেক্ষমাণ"}</h2><p>{profile ? display("course", "কোর্সের তথ্য অপেক্ষমাণ") : "আপনার Student record এখনো যুক্ত করা হয়নি"}</p><span>{user.email}</span></div><div className="sp-trainee-id"><small>TRAINEE ID</small><b>{traineeId}</b><span>Verified login identity</span></div></div>
        {!accessReady ? <article className="sp-panel"><h3>অ্যাকাউন্ট অনুমোদন অপেক্ষমাণ</h3><p>আপনার Trainee ID দিয়ে লগইন হয়েছে, তবে প্রতিষ্ঠানের administrator এখনো trainee role assign করেননি। অফিসের সঙ্গে যোগাযোগ করুন।</p></article> : !profile ? <article className="sp-panel"><h3>শিক্ষার্থী প্রোফাইল সংযুক্ত হয়নি</h3><p>আপনার Auth account তৈরি হয়েছে, কিন্তু ERP-তে এই account-এর সঙ্গে student profile link করা হয়নি। অফিসে Trainee ID জানিয়ে যোগাযোগ করুন।</p></article> : <div className="sp-dashboard-grid">
          <article className="sp-panel" id="profile"><div className="sp-panel-head"><div><span className="sp-kicker">MY PROFILE</span><h3>শিক্ষার্থী পরিচিতি</h3></div></div><p><b>কোর্স:</b> {display("course", "তথ্য নেই")}</p><p><b>ব্যাচ:</b> {display("batch", "তথ্য নেই")}</p><p><b>মোবাইল:</b> {display("phone", "তথ্য নেই")}</p><p><b>স্ট্যাটাস:</b> {String(profile.status ?? "active")}</p></article>
          <article className="sp-panel"><div className="sp-panel-head"><div><span className="sp-kicker">QUICK ACCESS</span><h3>শিক্ষার্থী সেবা</h3></div></div><div className="sp-quick-links"><Link href="/student/admit-card"><span>▣</span><b>Admit Card</b><small>প্রকাশিত প্রবেশপত্র দেখুন ↗</small></Link><Link href="/contact"><span>?</span><b>সহায়তা</b><small>অফিসে যোগাযোগ ↗</small></Link></div></article>
        </div>}
      </div>
    </section>
  </main>;
}
