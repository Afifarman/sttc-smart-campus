"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type PublicNotice = {
  id: string;
  title: string;
  document_no: string | null;
  subject: string | null;
  issue_date: string | null;
};

export default function NoticeBoard({ notices, setupMessage }: { notices: PublicNotice[]; setupMessage?: string }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return notices;
    return notices.filter((notice) =>
      [notice.title, notice.document_no, notice.subject, notice.issue_date]
        .some((value) => value?.toLocaleLowerCase().includes(term))
    );
  }, [notices, query]);

  return (
    <main className="notice-shell">
      <header className="notice-hero">
        <div className="notice-container">
          <p className="notice-eyebrow">STTC RANGPUR · OFFICIAL UPDATES</p>
          <h1>নোটিশ বোর্ড</h1>
          <p>ভর্তি, ক্লাস, মূল্যায়ন ও প্রতিষ্ঠানের অনুমোদিত বিজ্ঞপ্তি এক জায়গায় দেখুন।</p>
          <div className="notice-hero-meta">
            <span>{notices.length}টি প্রকাশিত নোটিশ</span>
            <Link href="/">হোম</Link><span aria-hidden="true">/</span><span>নোটিশ</span>
          </div>
        </div>
      </header>

      <section className="notice-container notice-content" aria-labelledby="notice-list-title">
        {setupMessage && <div className="notice-warning" role="alert">{setupMessage}</div>}
        <div className="notice-toolbar">
          <div>
            <p className="notice-eyebrow">NOTICE ARCHIVE</p>
            <h2 id="notice-list-title">সর্বশেষ বিজ্ঞপ্তি</h2>
            <p>শুধু অফিস থেকে “Issued” হিসেবে প্রকাশিত নোটিশ এখানে দেখানো হয়।</p>
          </div>
          <label className="notice-search">
            <span>নোটিশ খুঁজুন</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="শিরোনাম, নোটিশ নম্বর বা বিষয়"
            />
          </label>
        </div>

        {filtered.length > 0 ? (
          <div className="notice-list" aria-live="polite">
            {filtered.map((notice) => (
              <article className="notice-card" key={notice.id}>
                <div className="notice-date">
                  <span>{notice.issue_date ? new Date(`${notice.issue_date}T00:00:00`).toLocaleDateString("bn-BD", { day: "2-digit" }) : "—"}</span>
                  <small>{notice.issue_date ? new Date(`${notice.issue_date}T00:00:00`).toLocaleDateString("bn-BD", { month: "short", year: "numeric" }) : "তারিখ নেই"}</small>
                </div>
                <div className="notice-copy">
                  <div className="notice-card-meta">
                    <span>প্রকাশিত নোটিশ</span>
                    {notice.document_no && <span>নং: {notice.document_no}</span>}
                  </div>
                  <h3>{notice.title}</h3>
                  {notice.subject && <p>{notice.subject}</p>}
                </div>
                <span className="notice-issued">প্রকাশিত</span>
              </article>
            ))}
          </div>
        ) : (
          <div className="notice-empty" role="status">
            <span className="notice-empty-icon" aria-hidden="true">▤</span>
            <h3>{query ? "কোনো মিল পাওয়া যায়নি" : "এখনো কোনো নোটিশ প্রকাশ করা হয়নি"}</h3>
            <p>{query ? "অন্য শব্দ দিয়ে খুঁজে দেখুন অথবা সার্চ মুছে ফেলুন।" : "অফিস থেকে নোটিশ “Issued” করে প্রকাশ করলে এখানে স্বয়ংক্রিয়ভাবে দেখা যাবে।"}</p>
            {query && <button type="button" onClick={() => setQuery("")}>সার্চ মুছুন</button>}
          </div>
        )}
        <div className="notice-help">
          <div><strong>নোটিশ সম্পর্কে সহায়তা প্রয়োজন?</strong><p>অফিসের সঙ্গে যোগাযোগ করে বিজ্ঞপ্তির সত্যতা নিশ্চিত করুন।</p></div>
          <a href="/contact">যোগাযোগ করুন ↗</a>
        </div>
      </section>
      <footer className="notice-footer"><div className="notice-container"><Link href="/">STTC Smart Campus</Link><span>Success Technical Training Center · Rangpur, Bangladesh</span></div></footer>
    </main>
  );
}
