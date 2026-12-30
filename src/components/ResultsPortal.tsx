"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type PublicResult = {
  studentName: string;
  registrationNumber: string;
  examName: string;
  examYear: number;
  courseName: string;
  batchName: string | null;
  grade: string | null;
  gpa: number | null;
  outcome: "PASS" | "FAIL";
  certificateNumber: string | null;
  publishedAt: string;
};

const years = [2026, 2025, 2024, 2023, 2022];

export default function ResultsPortal() {
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [examYear, setExamYear] = useState("2026");
  const [results, setResults] = useState<PublicResult[] | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setResults(null);
    setLoading(true);

    try {
      const response = await fetch("/api/public/results/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          searchType: "registration",
          registrationNumber,
          examYear: Number(examYear)
        })
      });
      const payload = await response.json();

      if (!response.ok || !payload.success) {
        setMessage(payload.message || "ফলাফল অনুসন্ধান করা যায়নি।");
        return;
      }

      setResults(payload.data.results as PublicResult[]);
    } catch {
      setMessage("সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না। পরে আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="results-portal">
      <header className="rp-header">
        <Link className="rp-brand" href="/" aria-label="STTC Smart Campus home">
          <span className="rp-brand-mark" aria-hidden="true">S</span>
          <span>STTC <small>SMART CAMPUS</small></span>
        </Link>
        <nav aria-label="Main navigation">
          <Link href="/">হোম</Link>
          <Link href="/courses">কোর্স</Link>
          <Link href="/notices">নোটিশ</Link>
          <Link href="/results" aria-current="page">ফলাফল</Link>
        </nav>
        <Link className="rp-header-cta" href="/admission">ভর্তি তথ্য <span aria-hidden="true">↗</span></Link>
      </header>

      <section className="rp-hero">
        <div className="rp-container">
          <p className="rp-eyebrow">STTC SMART CAMPUS · RANGPUR</p>
          <h1>ফলাফল ও <em>সার্টিফিকেট</em> যাচাই</h1>
          <p className="rp-intro">
            প্রকাশিত STTC পরীক্ষার ফলাফল Registration Number ও পরীক্ষার বছর দিয়ে খুঁজুন।
            শুধু অনুমোদিত ও প্রকাশিত তথ্যই এখানে দেখানো হবে।
          </p>
          <div className="rp-hero-meta">
            <span><i aria-hidden="true" /> নিরাপদ ফলাফল অনুসন্ধান</span>
            <span>শুধু প্রকাশিত ফলাফল</span>
          </div>
        </div>
      </section>

      <section className="rp-main rp-container" aria-labelledby="rp-search-title">
        <div className="rp-search-card">
          <div className="rp-card-heading">
            <div>
              <p className="rp-eyebrow">RESULT LOOKUP</p>
              <h2 id="rp-search-title">আপনার ফলাফল খুঁজুন</h2>
            </div>
            <span className="rp-search-icon" aria-hidden="true">⌕</span>
          </div>

          <form onSubmit={handleSearch}>
            <div className="rp-field">
              <label htmlFor="registration-number">Registration Number</label>
              <input
                id="registration-number"
                name="registrationNumber"
                type="text"
                autoComplete="off"
                spellCheck={false}
                maxLength={64}
                required
                value={registrationNumber}
                onChange={(event) => setRegistrationNumber(event.target.value.toUpperCase())}
                placeholder="যেমন: RPL-IS-BBSP-L3-001896"
                aria-describedby="rp-registration-help"
              />
              <small id="rp-registration-help">আপনার রেজিস্ট্রেশন কার্ডে থাকা নম্বরটি লিখুন।</small>
            </div>
            <div className="rp-field">
              <label htmlFor="exam-year">Examination Year</label>
              <select id="exam-year" value={examYear} onChange={(event) => setExamYear(event.target.value)}>
                {years.map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
            </div>
            <button className="rp-submit" type="submit" disabled={loading || !registrationNumber.trim()}>
              {loading ? "অনুসন্ধান হচ্ছে…" : "ফলাফল খুঁজুন"}
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="rp-privacy-note">
            আপনার NID, জন্মতারিখ বা ব্যক্তিগত যোগাযোগের তথ্য এই সার্চে চাওয়া হয় না।
          </p>
        </div>

        {message && (
          <div className="rp-feedback" role="alert">
            <span className="rp-feedback-icon" aria-hidden="true">!</span>
            <div>
              <strong>ফলাফল দেখানো যাচ্ছে না</strong>
              <p>{message}</p>
              <small>নম্বর ও পরীক্ষার বছর যাচাই করুন। প্রয়োজন হলে STTC অফিসে যোগাযোগ করুন।</small>
            </div>
          </div>
        )}

        {results && results.length > 0 && (
          <section className="rp-results" aria-live="polite" aria-label="Published results">
            <div className="rp-results-heading">
              <div><p className="rp-eyebrow">PUBLISHED RECORDS</p><h2>প্রকাশিত ফলাফল</h2></div>
              <span>{results.length}টি ফলাফল</span>
            </div>
            {results.map((result, index) => (
              <article className="rp-result-card" key={result.registrationNumber + result.examName + result.examYear}>
                <div className="rp-result-top">
                  <div><small>STTC EXAMINATION RESULT · {index + 1}</small><h3>{result.examName}</h3></div>
                  <span className={result.outcome === "PASS" ? "rp-status rp-status-pass" : "rp-status rp-status-fail"}>
                    {result.outcome === "PASS" ? "উত্তীর্ণ" : "অনুত্তীর্ণ"}
                  </span>
                </div>
                <div className="rp-student-name">{result.studentName}</div>
                <div className="rp-result-grid">
                  <div><small>Registration Number</small><strong>{result.registrationNumber}</strong></div>
                  <div><small>Examination Year</small><strong>{result.examYear}</strong></div>
                  <div><small>Course</small><strong>{result.courseName}</strong></div>
                  <div><small>Batch</small><strong>{result.batchName || "—"}</strong></div>
                  <div><small>Grade</small><strong>{result.grade || "—"}</strong></div>
                  <div><small>GPA</small><strong>{result.gpa === null ? "—" : result.gpa.toFixed(2)}</strong></div>
                </div>
                {result.certificateNumber && (
                  <p className="rp-certificate">Certificate Number: <strong>{result.certificateNumber}</strong></p>
                )}
                <p className="rp-published">প্রকাশের তারিখ: {new Date(result.publishedAt).toLocaleDateString("bn-BD", { year: "numeric", month: "long", day: "numeric" })}</p>
              </article>
            ))}
          </section>
        )}
      </section>

      <footer className="rp-footer">
        <div className="rp-container">
          <strong>STTC Smart Campus</strong>
          <span>Success Technical Training Center · Rangpur, Bangladesh</span>
          <Link href="/contact">সহায়তা ও যোগাযোগ ↗</Link>
        </div>
      </footer>
    </main>
  );
}
