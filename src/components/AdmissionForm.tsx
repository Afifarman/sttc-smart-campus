"use client";

import { useState, type FormEvent } from "react";

type SubmissionResult = {
  ok?: boolean;
  error?: string;
  applicationCode?: string;
  automationStatus?: "sent" | "not_configured" | "failed";
};

export default function AdmissionForm({ initialCourse = "" }: { initialCourse?: string }) {
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setResult(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      fullName: String(values.get("fullName") ?? ""),
      phone: String(values.get("phone") ?? ""),
      email: String(values.get("email") ?? ""),
      courseName: String(values.get("courseName") ?? ""),
      preferredBatch: String(values.get("preferredBatch") ?? ""),
      educationLevel: String(values.get("educationLevel") ?? ""),
      consent: values.get("consent") === "on",
      website: String(values.get("website") ?? "")
    };

    try {
      const response = await fetch("/api/admission", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json() as SubmissionResult;
      if (!response.ok || !data.ok) {
        setResult({ ok: false, error: data.error ?? "আবেদন জমা হয়নি। আবার চেষ্টা করুন।" });
      } else {
        setResult(data);
        if (data.applicationCode) form.reset();
      }
    } catch {
      setResult({ ok: false, error: "সার্ভারের সঙ্গে সংযোগ করা যায়নি। আবার চেষ্টা করুন।" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="admission-form-section" aria-labelledby="admission-form-title">
      <div className="admission-form-heading">
        <div>
          <p className="public-eyebrow">APPLICATION FORM · ONLINE</p>
          <h2 id="admission-form-title">ভর্তি আবেদন জমা দিন</h2>
          <p>প্রাথমিক আবেদন জমা দিন। STTC অফিস তথ্য যাচাই করে পরবর্তী ধাপ জানাবে।</p>
        </div>
        <span className="admission-secure-label">Secure submission</span>
      </div>

      {result?.applicationCode ? (
        <div className="admission-success" role="status" aria-live="polite">
          <span className="admission-success-icon" aria-hidden="true">✓</span>
          <div>
            <h3>আপনার আবেদন গ্রহণ করা হয়েছে</h3>
            <p>আবেদন নম্বরটি সংরক্ষণ করুন। এটি ভর্তি নিশ্চিতকরণ নয়; অফিস আবেদন যাচাই করে যোগাযোগ করবে।</p>
            <strong>{result.applicationCode}</strong>
            {result.automationStatus === "not_configured" && <small>ইমেইল নোটিফিকেশন এখনো সংযুক্ত হয়নি। আবেদনটি ডেটাবেজে সংরক্ষিত হয়েছে।</small>}
            {result.automationStatus === "failed" && <small>আবেদন সংরক্ষিত হয়েছে, তবে নোটিফিকেশন পাঠানো যায়নি। অফিস আবেদনটি যাচাই করবে।</small>}
          </div>
        </div>
      ) : (
        <form className="admission-form" onSubmit={handleSubmit}>
          <div className="admission-field">
            <label htmlFor="admission-full-name">পূর্ণ নাম <span>*</span></label>
            <input id="admission-full-name" name="fullName" autoComplete="name" required minLength={2} maxLength={100} placeholder="আপনার সম্পূর্ণ নাম" />
          </div>
          <div className="admission-field">
            <label htmlFor="admission-phone">মোবাইল নম্বর <span>*</span></label>
            <input id="admission-phone" name="phone" type="tel" autoComplete="tel" required maxLength={20} placeholder="01XXXXXXXXX" />
          </div>
          <div className="admission-field">
            <label htmlFor="admission-email">ইমেইল (ঐচ্ছিক)</label>
            <input id="admission-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="name@example.com" />
          </div>
          <div className="admission-field">
            <label htmlFor="admission-course">কোর্স / ট্রেড <span>*</span></label>
            <input id="admission-course" name="courseName" defaultValue={initialCourse} required minLength={2} maxLength={120} placeholder="যে কোর্সে ভর্তি হতে চান" />
          </div>
          <div className="admission-field">
            <label htmlFor="admission-batch">পছন্দের ব্যাচ</label>
            <input id="admission-batch" name="preferredBatch" maxLength={100} placeholder="যেমন: Morning / Evening" />
          </div>
          <div className="admission-field">
            <label htmlFor="admission-education">শিক্ষাগত যোগ্যতা</label>
            <input id="admission-education" name="educationLevel" maxLength={120} placeholder="যেমন: SSC / HSC / Diploma" />
          </div>
          <div className="admission-honeypot" aria-hidden="true">
            <label htmlFor="admission-website">Website</label>
            <input id="admission-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <label className="admission-consent">
            <input type="checkbox" name="consent" required />
            <span>আমি নিশ্চিত করছি যে দেওয়া তথ্য সঠিক এবং ভর্তি-সংক্রান্ত যোগাযোগের জন্য STTC-কে সম্মতি দিচ্ছি। <b>*</b></span>
          </label>
          {result?.error && <p className="admission-error" role="alert">{result.error}</p>}
          <button className="admission-submit" type="submit" disabled={submitting}>
            {submitting ? "আবেদন জমা হচ্ছে..." : "আবেদন জমা দিন"}
            <span aria-hidden="true">↗</span>
          </button>
          <p className="admission-privacy">আপনার আবেদন তথ্য পাবলিকভাবে দেখানো হবে না। অনুমোদিত STTC কর্মীরাই আবেদন দেখতে পারবেন।</p>
        </form>
      )}
    </section>
  );
}
