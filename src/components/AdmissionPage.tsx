import Link from "next/link";
import BrandMark from "./BrandMark";
import AdmissionForm from "./AdmissionForm";

const nav: [string, string][] = [
  ["/about", "প্রতিষ্ঠান"], ["/courses", "কোর্সসমূহ"], ["/admission", "অনলাইন ভর্তি"],
  ["/notices", "নোটিশ"], ["/results", "ফলাফল"], ["/virtual-tour", "ল্যাব ট্যুর"],
  ["/gallery", "গ্যালারি"], ["/feedback", "অভিযোগ"], ["/contact", "যোগাযোগ"]
];

export default function AdmissionPage({ selectedCourse = "" }: { selectedCourse?: string }) {
  return (
    <main className="public-shell">
      <header className="public-header">
        <div className="public-header-inner">
          <Link href="/" className="public-brand"><BrandMark /><span>STTC <small>SMART CAMPUS</small></span></Link>
          <nav aria-label="পাবলিক নেভিগেশন">{nav.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
          <Link className="public-apply" href="/admission">আবেদন করুন ↗</Link>
        </div>
      </header>
      <section className="public-hero">
        <div className="public-container">
          <p className="public-eyebrow">ONLINE ADMISSION · STTC RANGPUR</p>
          <h1>অনলাইন ভর্তি</h1>
          <p>প্রাথমিক আবেদন জমা দিন। STTC অফিস তথ্য যাচাই করে পরবর্তী ধাপ জানাবে।</p>
          <div className="public-crumb"><Link href="/">হোম</Link><span>/</span><span>অনলাইন ভর্তি</span></div>
        </div>
      </section>
      <section className="public-content public-container">
        <AdmissionForm initialCourse={selectedCourse} />
        <aside className="public-note">
          <strong>গুরুত্বপূর্ণ তথ্য</strong>
          <p>আবেদন জমা দেওয়া ভর্তি নিশ্চিতকরণ নয়। আবেদন যাচাইয়ের পর STTC অফিস আপনার সঙ্গে যোগাযোগ করবে। এই ফর্মে NID, জন্ম নিবন্ধন বা সনদের কপি পাঠাবেন না; নিরাপদ ডকুমেন্ট আপলোড ব্যবস্থা আলাদাভাবে চালু হলে জানানো হবে।</p>
        </aside>
      </section>
      <footer className="public-footer">
        <div className="public-container">
          <Link href="/">STTC Smart Campus</Link>
          <span>Success Technical Training Center · Rangpur, Bangladesh</span>
          <Link href="/platform">সম্পূর্ণ ডিজিটাল ক্যাম্পাস পরিকল্পনা ↗</Link>
        </div>
      </footer>
    </main>
  );
}
