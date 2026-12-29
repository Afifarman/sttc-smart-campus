import Link from "next/link";
import Icon from "../../components/Icon";

const phases = [
  {
    number: "01",
    label: "PUBLIC WEBSITE",
    title: "মূল ওয়েবসাইট ও পাবলিক পোর্টাল",
    english: "Core Website & Public Portal",
    summary: "প্রতিষ্ঠানের পরিচিতি, কোর্স, ভর্তি, নোটিশ, ফলাফল ও জনসাধারণের তথ্যসেবা।",
    items: [
      ["প্রতিষ্ঠানের পরিচিতি", "About, governing body, trainers, assessors and verified NSDA documents"],
      ["কোর্স ও ট্রেড", "Retail Sales, IT Support, Food & Beverage, Plumbing and approved programmes"],
      ["অনলাইন ভর্তি", "Application form, document upload and downloadable acknowledgement"],
      ["নোটিশ ও ফলাফল", "Admission notices, routines, assessment notices and result lookup"],
      ["ভার্চুয়াল ক্যাম্পাস", "Classroom and practical-lab photo, video or 360° tour"],
      ["গ্যালারি ও অ্যালামনাই", "Training photos, assessment events and verified success stories"],
      ["অভিযোগ ও যোগাযোগ", "Feedback form, contact information, map and WhatsApp support"],
      ["Smart FAQ", "Bilingual frequently-asked-questions assistant"]
    ]
  },
  {
    number: "02",
    label: "STUDENT SERVICES",
    title: "স্টুডেন্ট পোর্টাল ও স্মার্ট অটোমেশন",
    english: "Student Portal & Smart Automation",
    summary: "শিক্ষার্থীর নিজস্ব অ্যাকাউন্ট, শেখার উপকরণ, কার্ড, পরীক্ষা ও চাকরির সেবা।",
    items: [
      ["শিক্ষার্থী ড্যাশবোর্ড", "Profile, attendance, class routine and assessment information"],
      ["ID ও Admit Card", "Approved trainee ID and QR-enabled admit card"],
      ["Certificate Verification", "Public certificate and trainee-result verification"],
      ["CBLM ও ই-লাইব্রেরি", "Trade-wise CS, CBLM, lecture sheets and learning videos"],
      ["Mock Test", "Trade-based MCQ and theory practice"],
      ["Stipend Tracker", "Bank information and pending / approved / paid status"],
      ["Payment", "bKash, Nagad and card checkout with receipts, after provider approval"],
      ["Job & CV Bank", "Alumni CV profiles, employer accounts and job listings"],
      ["SMS Notifications", "Application, attendance, class and assessment alerts"]
    ]
  },
  {
    number: "03",
    label: "INSTITUTE ERP",
    title: "পূর্ণাঙ্গ অফিস ও NSDA ম্যানেজমেন্ট",
    english: "Admin ERP & NSDA Management",
    summary: "অফিস, প্রশিক্ষক ও হিসাব বিভাগের জন্য নিয়ন্ত্রিত প্রশাসনিক ব্যবস্থাপনা।",
    items: [
      ["Batch & Assessment", "Batch allocation, NSDA registration, schedules and assessor records"],
      ["Attendance & Hours", "Daily attendance, percentage and training-hour calculations"],
      ["Lab Inventory", "Equipment, tools, raw materials, stock and inspection-ready lists"],
      ["Official Documents", "Letterhead, official letters and TA/DA sheets in PDF"],
      ["Accounts & Stipend", "Income, expense and attendance-based allowance sheets"],
      ["Role-Based Access", "Super admin, office staff, trainer and accountant permissions"],
      ["Analytics & Reports", "Monthly and project summary, charts and Excel / CSV export"],
      ["Backup & Audit", "Scheduled backups, activity logs and recovery procedures"]
    ]
  }
];

const foundations = [
  ["বাংলা + English", "প্রতিটি প্রধান পেজে ভাষা পরিবর্তনের সুবিধা"],
  ["Mobile-first", "Android, iPhone, tablet ও desktop-এ ব্যবহারযোগ্য"],
  ["Security", "HTTPS, least-privilege access, validation and audit trails"],
  ["Privacy", "NID, birth certificate and bank data protected by access policies"],
  ["Free-first", "শুরুতে বিনামূল্যের অবকাঠামো; paid gateway/SMS optional"],
  ["NSDA accuracy", "অনুমোদন, registration ও assessment তথ্য যাচাই করে প্রকাশ"]
];

export default function PlatformPage() {
  return (
    <main className="platform-page">
      <header className="platform-hero">
        <div className="platform-wrap">
          <Link href="/" className="back-link"><Icon name="arrow-left" /> STTC Smart Campus</Link>
          <p className="eyebrow">SUCCESS TECHNICAL TRAINING CENTER · RANGPUR</p>
          <h1>একটি ক্যাম্পাস।<br /><em>সব ডিজিটাল সেবা।</em></h1>
          <p className="lead">STP Website, Student Portal ও Institute ERP—তিনটি পর্যায়ে একটি সমন্বিত, দ্বিভাষিক ও মোবাইল-প্রথম ডিজিটাল প্ল্যাটফর্ম।</p>
          <div className="hero-actions">
            <a className="primary-action" href="#phases">তিনটি পর্যায় দেখুন <Icon name="arrow-down" /></a>
            <Link className="secondary-action" href="/#contact">প্রতিষ্ঠানের সঙ্গে যোগাযোগ</Link>
          </div>
          <div className="hero-meta"><span>3 PHASES</span><span>25+ MODULES</span><span>BN / EN</span><span>FREE-FIRST ARCHITECTURE</span></div>
        </div>
      </header>

      <section className="platform-intro platform-wrap">
        <div><p className="eyebrow">THE DIGITAL CAMPUS PLAN</p><h2>প্রশিক্ষণ থেকে<br /><em>প্রতিষ্ঠান পরিচালনা—এক জায়গায়।</em></h2></div>
        <p>এই পোর্টালটি STTC-এর ডিজিটাল সেবাগুলোর পরিকল্পিত কেন্দ্র। প্রতিটি মডিউল ধাপে ধাপে চালু হবে। যেসব সেবার জন্য সরকারি অনুমোদন, তৃতীয়-পক্ষের API বা অর্থপ্রদানের ব্যবস্থা প্রয়োজন, সেগুলো যাচাই ও অনুমোদনের পর সংযুক্ত হবে।</p>
      </section>

      <section className="phase-list platform-wrap" id="phases">
        {phases.map((phase) => (
          <article className="phase-card" key={phase.number}>
            <div className="phase-top"><span className="phase-number">{phase.number}</span><span className="eyebrow">{phase.label}</span></div>
            <h2>{phase.title}</h2><p className="phase-en">{phase.english}</p><p className="phase-summary">{phase.summary}</p>
            <div className="module-grid">
              {phase.items.map(([name, description]) => <div className="module-item" key={name}><span className="module-dot" /><div><h3>{name}</h3><p>{description}</p></div></div>)}
            </div>
          </article>
        ))}
      </section>

      <section className="foundation-section">
        <div className="platform-wrap">
          <p className="eyebrow">PLATFORM FOUNDATIONS</p><h2>শুরু থেকেই যে বিষয়গুলো নিশ্চিত করতে হবে</h2>
          <div className="foundation-grid">{foundations.map(([title, description]) => <div className="foundation-item" key={title}><Icon name="check-circle" /><div><h3>{title}</h3><p>{description}</p></div></div>)}</div>
        </div>
      </section>

      <section className="platform-next platform-wrap">
        <div><p className="eyebrow">NEXT STEP</p><h2>প্রথমে Phase 1-এর কার্যকর পাবলিক পোর্টাল।</h2><p>এরপর Student Portal এবং Admin ERP-তে একই ডেটা ও অনুমতি-ব্যবস্থা ব্যবহার করে ধাপে ধাপে সম্প্রসারণ।</p></div>
        <Link href="/#contact" className="primary-action">STTC-এর সঙ্গে যোগাযোগ <Icon name="arrow-up-right" /></Link>
      </section>

      <style jsx global>{`
        .platform-page{background:#f7f8f6;color:#102c3a;min-height:100vh}
        .platform-wrap{width:min(1120px,calc(100% - 48px));margin-inline:auto}
        .platform-hero{background:#102c3a;color:#fff;padding:34px 0 76px}
        .back-link{display:inline-flex;align-items:center;gap:9px;color:#d4e1dc;font-size:13px}
        .platform-hero .eyebrow{margin-top:76px;color:#e7b968}
        .platform-hero h1{font-size:clamp(48px,7vw,82px);line-height:1.12;letter-spacing:-.04em;margin:20px 0}
        .platform-hero h1 em,.platform-intro h2 em{font-style:normal;color:#e7b968}
        .platform-hero .lead{max-width:650px;color:#d0ddd7;font-size:17px;line-height:1.9}
        .hero-actions{display:flex;align-items:center;gap:22px;flex-wrap:wrap;margin-top:28px}
        .primary-action,.secondary-action{display:inline-flex;align-items:center;gap:12px;padding:14px 18px;border-radius:8px;font-size:13px;font-weight:700}
        .primary-action{background:#176b62;color:#fff}
        .secondary-action{border:1px solid #668078;color:#fff}
        .hero-meta{display:flex;gap:28px;flex-wrap:wrap;margin-top:62px;padding-top:20px;border-top:1px solid #ffffff28;color:#b8cbc3;font:600 10px Manrope,Inter,sans-serif;letter-spacing:.14em}
        .platform-intro{display:grid;grid-template-columns:1fr 1fr;gap:60px;padding-top:82px;padding-bottom:55px;align-items:end}
        .platform-page .eyebrow{font:700 10px Manrope,Inter,sans-serif;letter-spacing:.16em;color:#176b62}
        .platform-intro h2,.platform-next h2{font-size:clamp(30px,4vw,44px);line-height:1.3;margin:16px 0}
        .platform-intro>p,.platform-next p{font-size:14px;line-height:2;color:#64748b;margin:0}
        .phase-list{display:grid;gap:24px;padding-bottom:85px}
        .phase-card{background:#fff;border:1px solid #e2e8e5;border-radius:16px;padding:34px;box-shadow:0 12px 34px #102c3a08}
        .phase-top{display:flex;align-items:center;gap:15px}
        .phase-number{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:#edf4f1;color:#176b62;font:800 16px Manrope,Inter,sans-serif}
        .phase-card h2{font-size:29px;margin:22px 0 2px}
        .phase-en{font:600 12px Manrope,Inter,sans-serif;letter-spacing:.03em;color:#9b7138;margin:0}
        .phase-summary{color:#64748b;font-size:14px;line-height:1.9;margin:12px 0 25px}
        .module-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 28px;border-top:1px solid #e8eeeb}
        .module-item{display:flex;gap:12px;padding:17px 0;border-bottom:1px solid #edf1ef}
        .module-dot{width:8px;height:8px;border-radius:50%;background:#e7b968;margin-top:7px;flex:0 0 auto}
        .module-item h3,.foundation-item h3{font-size:15px;margin:0 0 4px}
        .module-item p,.foundation-item p{font-size:12px;line-height:1.8;color:#64748b;margin:0}
        .foundation-section{background:#eef1ed;padding:72px 0}
        .foundation-section h2{font-size:clamp(26px,3vw,36px);margin:14px 0 28px}
        .foundation-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
        .foundation-item{display:flex;gap:13px;padding:18px;background:#fff;border-radius:12px}
        .foundation-item :global(svg){width:19px;height:19px;color:#176b62;flex:0 0 auto}
        .platform-next{display:flex;justify-content:space-between;align-items:center;gap:30px;padding-top:70px;padding-bottom:80px}
        .platform-next>div{max-width:650px}
        @media(max-width:720px){.platform-wrap{width:calc(100% - 36px)}.platform-hero{padding-bottom:54px}.platform-hero .eyebrow{margin-top:54px}.platform-hero .lead{font-size:15px}.hero-meta{gap:14px 20px;margin-top:42px}.platform-intro{grid-template-columns:1fr;gap:18px;padding-top:58px}.phase-card{padding:23px 18px}.phase-card h2{font-size:24px}.module-grid{grid-template-columns:1fr}.foundation-grid{grid-template-columns:1fr;gap:12px}.platform-next{align-items:flex-start;flex-direction:column;padding-top:55px;padding-bottom:60px}}
      `}</style>
    </main>
  );
}
