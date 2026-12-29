"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import "./erp.css";

const modules = [
  { name: "শিক্ষার্থী ব্যবস্থাপনা", en: "Student Management", group: "Academic", code: "STU", description: "Trainee profile, admission records, ID and QR verification.", icon: "01" },
  { name: "কোর্স ও ট্রেড", en: "Courses & Trades", group: "Academic", code: "CRS", description: "Course catalogue, trade setup, curriculum and duration.", icon: "02" },
  { name: "ব্যাচ ও সময়সূচি", en: "Batch & Schedule", group: "Academic", code: "BAT", description: "Batch creation, trainer assignment and class calendar.", icon: "03" },
  { name: "প্রশিক্ষক ব্যবস্থাপনা", en: "Trainer Management", group: "People", code: "TRN", description: "Trainer profiles, assignments and workload records.", icon: "04" },
  { name: "উপস্থিতি ও ঘণ্টা", en: "Attendance & Hours", group: "Operations", code: "ATT", description: "Daily attendance, late/absence and training-hour tracking.", icon: "05" },
  { name: "NSDA Assessment", en: "Assessment", group: "Academic", code: "ASM", description: "Assessment plans, competency evidence and result records.", icon: "06" },
  { name: "ল্যাব ও সম্পদ", en: "Lab & Assets", group: "Operations", code: "AST", description: "Equipment register, issue/return and maintenance history.", icon: "07" },
  { name: "হিসাব ও ভাউচার", en: "Accounts & Vouchers", group: "Finance", code: "FIN", description: "Income, expenses, payment ledger and voucher register.", icon: "08" },
  { name: "উপবৃত্তি", en: "Stipend", group: "Finance", code: "STP", description: "Eligibility review, beneficiary register and payment status.", icon: "09" },
  { name: "নথি ও চিঠিপত্র", en: "Documents", group: "Administration", code: "DOC", description: "Office orders, letters, certificates and document numbering.", icon: "10" },
  { name: "রিপোর্ট ও বিশ্লেষণ", en: "Reports & Analytics", group: "Administration", code: "RPT", description: "Verified academic, operational and financial reports.", icon: "11" },
  { name: "ব্যবহারকারী ও অনুমতি", en: "Users & Permissions", group: "Security", code: "IAM", description: "Role-based access, approvals and audit trail.", icon: "12" },
];
const groups = ["All", "Academic", "People", "Operations", "Finance", "Administration", "Security"];

export default function ErpFoundationPage() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const visibleModules = useMemo(() => modules.filter((module) => {
    const matchesGroup = group === "All" || module.group === group;
    const term = query.trim().toLocaleLowerCase();
    const matchesQuery = !term || [module.name, module.en, module.description, module.code].some((value) => value.toLocaleLowerCase().includes(term));
    return matchesGroup && matchesQuery;
  }), [group, query]);

  return (
    <main className="erp-shell">
      <aside className="erp-sidebar">
        <Link className="erp-brand" href="/" aria-label="STTC Smart Campus home">
          <span className="erp-brand-mark">ST</span>
          <span><strong>STTC</strong><small>SMART CAMPUS</small></span>
        </Link>
        <div className="erp-side-label">WORKSPACE</div>
        <nav className="erp-nav" aria-label="ERP navigation">
          <a className="active" href="#overview"><span>▦</span> Overview</a>
          <a href="#modules"><span>▤</span> ERP Modules</a>
          <a href="#rollout"><span>◷</span> Implementation</a>
        </nav>
        <div className="erp-sidebar-bottom">
          <span className="erp-avatar">ST</span>
          <span><strong>STTC Administration</strong><small>Preview workspace</small></span>
        </div>
      </aside>
      <section className="erp-main" id="overview">
        <header className="erp-topbar">
          <div className="erp-breadcrumb">STTC / <strong>Institute ERP</strong></div>
          <div className="erp-top-actions"><span className="erp-language">বাংলা / EN</span><span className="erp-preview-pill"><i /> PREVIEW · DEMO DATA</span></div>
        </header>
        <div className="erp-content">
          <section className="erp-welcome">
            <div><div className="erp-eyebrow">INSTITUTE MANAGEMENT SYSTEM</div><h1>প্রতিষ্ঠান পরিচালনা,<br /><em>এখন আরও সুসংগঠিত।</em></h1><p>Success Technical Training Center · Rangpur</p></div>
            <div className="erp-welcome-mark" aria-hidden="true"><span>ST</span><small>SMART CAMPUS</small></div>
          </section>
          <div className="erp-notice" role="status"><span className="erp-notice-icon">i</span><p><strong>Preview foundation is active.</strong> এটি Phase 3-এর প্রাথমিক UI। কোনো বাস্তব শিক্ষার্থী, আর্থিক বা প্রতিষ্ঠানের তথ্য এখানে দেখানো বা পরিবর্তন করা হচ্ছে না। Authentication, database policies এবং approval workflow যাচাই না হওয়া পর্যন্ত সব operational action বন্ধ থাকবে।</p></div>
          <section className="erp-stat-grid" aria-label="ERP setup status">
            <article className="erp-stat"><span>ERP MODULES</span><strong>12</strong><small>Planned module areas</small></article>
            <article className="erp-stat"><span>DATABASE TABLES</span><strong>—</strong><small>Not provisioned yet</small></article>
            <article className="erp-stat"><span>ACTIVE USERS</span><strong>—</strong><small>Awaiting secure access setup</small></article>
            <article className="erp-stat"><span>LIVE OPERATIONS</span><strong className="erp-stat-off">OFF</strong><small>Preview-only foundation</small></article>
          </section>
          <section className="erp-modules" id="modules">
            <div className="erp-section-heading"><div><div className="erp-eyebrow">SYSTEM DIRECTORY</div><h2>ERP Modules</h2><p>একটি জায়গা থেকে প্রতিষ্ঠানের প্রতিটি বিভাগ সাজানোর ভিত্তি।</p></div><label className="erp-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search modules..." aria-label="Search ERP modules" /></label></div>
            <div className="erp-filters" aria-label="Filter modules">{groups.map((item) => <button key={item} type="button" className={group === item ? "selected" : ""} onClick={() => setGroup(item)}>{item === "All" ? "সব বিভাগ" : item}</button>)}</div>
            <div className="erp-module-grid">
              {visibleModules.map((module) => <article className="erp-module-card" key={module.code}><div className="erp-module-card-top"><span className="erp-module-icon">{module.icon}</span><span className="erp-module-code">{module.code}</span></div><div className="erp-module-group">{module.group}</div><h3>{module.name}</h3><div className="erp-module-en">{module.en}</div><p>{module.description}</p><div className="erp-module-footer"><span>পরিকল্পিত মডিউল</span><span className="erp-module-arrow" aria-hidden="true">↗</span></div></article>)}
              {visibleModules.length === 0 && <div className="erp-empty">কোনো মডিউল পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন।</div>}
            </div>
          </section>
          <section className="erp-rollout" id="rollout">
            <div><div className="erp-eyebrow">DELIVERY ROADMAP</div><h2>নিরাপদ ধাপে বাস্তবায়ন</h2><p>প্রতিটি ধাপ আলাদা করে তৈরি, পরীক্ষা এবং অনুমোদন করা হবে।</p></div>
            <ol>
              <li className="current"><span>01</span><div><strong>Foundation & Access Control</strong><small>বর্তমান কাজ · UI, architecture, permissions</small></div><b>IN PROGRESS</b></li>
              <li><span>02</span><div><strong>Academic Operations</strong><small>Students, trainers, courses, batches</small></div><b>PLANNED</b></li>
              <li><span>03</span><div><strong>Training & Assessment</strong><small>Attendance, hours, NSDA assessment</small></div><b>PLANNED</b></li>
              <li><span>04</span><div><strong>Finance & Administration</strong><small>Accounts, stipend, documents, reports</small></div><b>PLANNED</b></li>
              <li><span>05</span><div><strong>Security & Acceptance</strong><small>RLS, audit, backup, mobile and UAT</small></div><b>PLANNED</b></li>
            </ol>
          </section>
          <footer className="erp-footer"><span>STTC SMART CAMPUS · PHASE 3</span><span>PREVIEW FOUNDATION · NO PRODUCTION DATA</span></footer>
        </div>
      </section>
    </main>
  );
}
