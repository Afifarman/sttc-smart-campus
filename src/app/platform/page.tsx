import Link from "next/link";
import Icon from "../../components/Icon";
import "./platform.css";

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
          <Link href="/" className="back-link">← STTC Smart Campus</Link>
          <p className="eyebrow">SUCCESS TECHNICAL TRAINING CENTER · RANGPUR</p>
          <h1>একটি ক্যাম্পাস।<br /><em>সব ডিজিটাল সেবা।</em></h1>
          <p className="lead">STP Website, Student Portal ও Institute ERP—তিনটি পর্যায়ে একটি সমন্বিত, দ্বিভাষিক ও মোবাইল-প্রথম ডিজিটাল প্ল্যাটফর্ম।</p>
          <div className="hero-actions">
            <a className="primary-action" href="#phases">তিনটি পর্যায় দেখুন <Icon name="arrow-right" /></a>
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
          <div className="foundation-grid">{foundations.map(([title, description]) => <div className="foundation-item" key={title}><span className="foundation-check">✓</span><div><h3>{title}</h3><p>{description}</p></div></div>)}</div>
        </div>
      </section>

      <section className="platform-next platform-wrap">
        <div><p className="eyebrow">NEXT STEP</p><h2>প্রথমে Phase 1-এর কার্যকর পাবলিক পোর্টাল।</h2><p>এরপর Student Portal এবং Admin ERP-তে একই ডেটা ও অনুমতি-ব্যবস্থা ব্যবহার করে ধাপে ধাপে সম্প্রসারণ।</p></div>
        <Link href="/#contact" className="primary-action">STTC-এর সঙ্গে যোগাযোগ <Icon name="arrow-up-right" /></Link>:60px}}
      `}</style>
    </main>
  );
}
