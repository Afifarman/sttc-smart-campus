"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import "./erp.css";
import "./crud.css";

type ModuleGroup = {
  id: string;
  title: string;
  en: string;
  code: string;
  description: string;
  features: string[];
};

const moduleGroups: ModuleGroup[] = [
  { id:"admin",title:"অ্যাডমিন ড্যাশবোর্ড ও রোল ব্যবস্থাপনা",en:"Admin Dashboard & Role Management",code:"ADM",description:"প্রতিষ্ঠানের প্রশাসনিক নিয়ন্ত্রণ, ব্যবহারকারী, অনুমতি ও কার্যক্রমের নিরীক্ষা।",features:["Super Admin Dashboard","Institute Admin Dashboard","Department/Section Management","Role-Based Access Control (RBAC)","User Permission Management","Staff Account Management","Login History","Activity & Audit Log","Approval Management"] },
  { id:"students",title:"শিক্ষার্থী ও প্রশিক্ষণার্থী ব্যবস্থাপনা",en:"Student & Trainee Management",code:"STD",description:"ভর্তি থেকে সনদ ও গ্র্যাজুয়েশন পর্যন্ত প্রশিক্ষণার্থীর সম্পূর্ণ প্রোফাইল।",features:["Student Registration","Trainee Profile Management","Trainee ID Generation","QR Code Verification","Batch Enrollment","Student Status Tracking","Dropout Management","Graduate Management","Student Documents","Student Search & Filtering"] },
  { id:"courses",title:"কোর্স, ব্যাচ ও প্রশিক্ষক ব্যবস্থাপনা",en:"Course, Batch & Trainer Management",code:"CBT",description:"কোর্স, ট্রেড, ব্যাচ, প্রশিক্ষক এবং প্রশিক্ষণ ক্যালেন্ডারের সমন্বয়।",features:["Course Management","Trade Management","Batch Creation","Batch Scheduling","Trainer Assignment","Training Calendar","Course Duration & Hour Tracking","Batch Transfer","Course Completion Tracking"] },
  { id:"nsda",title:"NSDA অ্যাসেসমেন্ট ব্যবস্থাপনা",en:"NSDA Assessment Management",code:"NSD",description:"CBT/CBA ভিত্তিক দক্ষতা যাচাই, মূল্যায়ন এবং ফলাফল সংরক্ষণ।",features:["Competency-Based Training (CBT)","Competency-Based Assessment (CBA)","Assessment Schedule","Assessment Checklist","Assessment Marks","Assessor Information","Competency Tracking","Assessment Result","Pass/Fail Reports","Reassessment Management"] },
  { id:"attendance",title:"উপস্থিতি ও প্রশিক্ষণ ঘণ্টা",en:"Attendance & Training Hours",code:"ATT",description:"শিক্ষার্থী ও প্রশিক্ষকের উপস্থিতি, সময় এবং সংশোধনের অনুমোদন।",features:["Student Attendance","Trainer Attendance","Daily Attendance","Monthly Attendance","Class-wise Attendance","Training Hours Calculation","Absent/Present/Late Tracking","Attendance Reports","Attendance Correction Approval"] },
  { id:"inventory",title:"ল্যাব ও ইনভেন্টরি ব্যবস্থাপনা",en:"Lab & Inventory Management",code:"INV",description:"ল্যাব সরঞ্জাম, সম্পদ শনাক্তকরণ, ইস্যু-রিটার্ন ও রক্ষণাবেক্ষণ।",features:["Computer/Laptop Inventory","Lab Equipment Management","Equipment Registration","Asset ID","QR Asset Tracking","Equipment Issue/Return","Maintenance Records","Damaged Equipment Reports","Stock Management","Inventory History"] },
  { id:"finance",title:"হিসাব ও আর্থিক ব্যবস্থাপনা",en:"Accounts & Financial Management",code:"FIN",description:"ফি, আয়-ব্যয়, পেমেন্ট, ভাউচার ও আর্থিক প্রতিবেদন।",features:["Admission Fee Records","Course Fee Management","Income Management","Expense Management","Payment Records","Voucher Generation","Daily Cashbook","Monthly Financial Reports","Financial Statements"] },
  { id:"stipend",title:"উপবৃত্তি ব্যবস্থাপনা",en:"Stipend Management",code:"STP",description:"যোগ্যতা যাচাই, উপস্থিতিভিত্তিক হিসাব এবং উপবৃত্তি বিতরণ ট্র্যাকিং।",features:["Student Stipend Records","Eligibility Tracking","Attendance-based Eligibility","Monthly Stipend Sheet","Payment Status","Beneficiary List","Stipend History","Exportable Reports"] },
  { id:"documents",title:"প্রশাসনিক নথি ব্যবস্থাপনা",en:"Administrative Document Management",code:"DOC",description:"অফিসিয়াল চিঠি, নোটিশ, সনদ, বিল ও অফিস আদেশের নথি প্রস্তুতি।",features:["Official Letterhead Generator","Office Notice Generator","Training Certificate Records","Experience Certificate","Trainer Appointment Letter","TA/DA Bill Generator","Office Order Generator","Document Numbering","PDF Print & Download"] },
  { id:"reports",title:"রিপোর্ট ও অ্যানালিটিক্স",en:"Reports & Analytics",code:"RPT",description:"একাডেমিক, উপস্থিতি, মূল্যায়ন, সম্পদ ও আর্থিক তথ্যের রিপোর্টিং।",features:["Total Student Report","Course-wise Student Report","Batch-wise Report","Trainer Performance","Attendance Analytics","NSDA Assessment Analytics","Inventory Report","Income & Expense Report","Stipend Report","Monthly/Yearly Reports","Excel/CSV/PDF Export"] }
];

const allFeatures = moduleGroups.reduce((sum, group) => sum + group.features.length, 0);

export default function ErpFoundationPage() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("all");
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return moduleGroups.filter((group) => {
      const selected = active === "all" || group.id === active;
      const content = [group.title,group.en,group.code,group.description,...group.features].join(" ").toLocaleLowerCase();
      return selected && (!term || content.includes(term));
    });
  }, [active,query]);

  return (
    <main className="erp-shell">
      <aside className="erp-sidebar">
        <Link className="erp-brand" href="/" aria-label="STTC Smart Campus home">
          <span className="erp-brand-mark">ST</span><span><strong>STTC</strong><small>SMART CAMPUS</small></span>
        </Link>
        <div className="erp-side-label">WORKSPACE</div>
        <nav className="erp-nav" aria-label="ERP navigation">
          <a className="active" href="#overview"><span>▦</span> Overview</a>
          <a href="#modules"><span>▤</span> All modules</a>
          <a href="#delivery"><span>◷</span> Delivery plan</a>
          <Link href="/"><span>⌂</span> Main website</Link>
        </nav>
        <div className="erp-sidebar-bottom"><span className="erp-avatar">ST</span><span><strong>STTC Administration</strong><small>Feature branch preview</small></span></div>
      </aside>

      <section className="erp-main" id="overview">
        <header className="erp-topbar">
          <div className="erp-breadcrumb">STTC / <strong>Institute ERP · Phase 3</strong></div>
          <div className="erp-top-actions"><span className="erp-language">বাংলা / EN</span><span className="erp-preview-pill"><i /> FEATURE PREVIEW · DEMO</span></div>
        </header>

        <div className="erp-content">
          <section className="erp-welcome">
            <div><div className="erp-eyebrow">INSTITUTE MANAGEMENT SYSTEM · PHASE 3</div><h1>প্রতিষ্ঠানের সব কার্যক্রম,<br/><em>একটি সমন্বিত প্ল্যাটফর্মে।</em></h1><p>Success Technical Training Center · Rangpur</p></div>
            <div className="erp-welcome-mark" aria-hidden="true"><span>ST</span><small>SMART CAMPUS</small></div><Link className="erp-workspace-entry" href="/erp/workspace">Open Operational Workspace →</Link>
          </section>

          <div className="erp-notice" role="status"><span className="erp-notice-icon">i</span><p><strong>নিরাপদ Feature Preview.</strong> এই branch-এ staff sign-in, role-gated workspace এবং ১০টি বিভাগের CRUD UI যুক্ত হয়েছে। Supabase migration ও প্রথম Admin role এখনো আলাদাভাবে অনুমোদন/সেটআপ না হওয়া পর্যন্ত কোনো live database record তৈরি হবে না।</p></div>

          <section className="erp-stat-grid" aria-label="Phase 3 module summary">
            <article className="erp-stat"><span>MAIN MODULE GROUPS</span><strong>10</strong><small>আপনার নির্ধারিত ১০টি বিভাগ</small></article>
            <article className="erp-stat"><span>SUB-MODULES</span><strong>{allFeatures}</strong><small>সম্পূর্ণ feature catalogue</small></article>
            <article className="erp-stat"><span>CRUD MODULES</span><strong>10</strong><small>RLS ও audit ভিত্তিক</small></article>
            <article className="erp-stat"><span>PRODUCTION ACTIONS</span><strong className="erp-stat-off">OFF</strong><small>কোনো live পরিবর্তন নয়</small></article>
          </section>

          <section className="erp-modules" id="modules">
            <div className="erp-section-heading"><div><div className="erp-eyebrow">COMPLETE MODULE DIRECTORY</div><h2>Phase 3 · ১০টি বিভাগ</h2><p>প্রতিটি বিভাগ খুলে তার সব নির্ধারিত sub-module দেখুন।</p></div><label className="erp-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search module or feature..." aria-label="Search modules and features"/></label></div>
            <div className="erp-filters" aria-label="Filter modules"><button type="button" className={active === "all" ? "selected" : ""} onClick={() => setActive("all")}>সব বিভাগ · ১০</button>{moduleGroups.map((group) => <button type="button" key={group.id} className={active === group.id ? "selected" : ""} onClick={() => setActive(group.id)}>{group.code}</button>)}</div>

            <div className="erp-complete-grid">
              {filtered.map((group) => <details className="erp-domain-card" key={group.id} open={Boolean(query.trim())}>
                <summary><span className="erp-domain-number">{String(moduleGroups.indexOf(group)+1).padStart(2,"0")}</span><span className="erp-domain-title"><strong>{group.title}</strong><small>{group.en}</small></span><span className="erp-domain-count">{group.features.length} FEATURES</span><span className="erp-domain-toggle">＋</span></summary>
                <div className="erp-domain-body"><p>{group.description}</p><ul>{group.features.map((feature) => <li key={feature}><span>✓</span>{feature}</li>)}</ul><div className="erp-domain-foot"><span>{group.code} · MODULE BLUEPRINT</span><span>Operational status: Not connected</span></div></div>
              </details>)}
              {filtered.length === 0 && <div className="erp-empty">কোনো মডিউল বা ফিচার পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।</div>}
            </div>
          </section>

          <section className="erp-rollout" id="delivery">
            <div><div className="erp-eyebrow">IMPLEMENTATION ROADMAP</div><h2>পরিকল্পনা থেকে নিরাপদ ERP</h2><p>বড় ERP-কে নিয়ন্ত্রিত, পরীক্ষাযোগ্য delivery phase-এ ভাগ করা হয়েছে।</p></div>
            <ol>
              <li className="current"><span>01</span><div><strong>Module catalogue & UX foundation</strong><small>সম্পন্ন এই branch-এ · ১০ বিভাগ, {allFeatures} sub-module</small></div><b>UI READY</b></li>
              <li><span>02</span><div><strong>Identity, roles & approvals</strong><small>Authentication, RBAC, staff accounts, audit events</small></div><b>PLANNED</b></li>
              <li><span>03</span><div><strong>Academic & training operations</strong><small>Students, courses, batches, trainers, attendance</small></div><b>PLANNED</b></li>
              <li><span>04</span><div><strong>NSDA, assets & finance</strong><small>Assessment, inventory, accounts, stipend</small></div><b>PLANNED</b></li>
              <li><span>05</span><div><strong>Documents, reports & acceptance</strong><small>PDF/export, RLS tests, backups, accessibility, UAT</small></div><b>PLANNED</b></li>
            </ol>
          </section>

          <footer className="erp-footer"><span>STTC SMART CAMPUS · PHASE 3 ERP</span><span>FEATURE BRANCH PREVIEW · NO PRODUCTION DATA</span></footer>
        </div>
      </section>
    </main>
  );
}
