"use client";

import { useState } from "react";
import type { FormEvent } from "react";

type FormState = "idle" | "submitting" | "success" | "error";

export default function FeedbackForm() {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");
  const [submissionCode, setSubmissionCode] = useState("");
  const [category, setCategory] = useState("suggestion");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "submitting") return;
    setState("submitting");
    setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      category,
      fullName: String(form.get("fullName") ?? ""),
      contact: String(form.get("contact") ?? ""),
      message: String(form.get("message") ?? ""),
      consent: form.get("consent") === "on",
      website: String(form.get("website") ?? "")
    };

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "জমা দেওয়া যায়নি। আবার চেষ্টা করুন।");
      setSubmissionCode(result.submissionCode || "");
      setState("success");
      formElement.reset();
      setCategory("suggestion");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      setState("error");
    }
  }

  return <section className="feedback-layout" aria-labelledby="feedback-form-title">
    <div className="feedback-intro-card">
      <span className="public-eyebrow">YOUR VOICE MATTERS</span>
      <h2 id="feedback-form-title">আপনার মতামত আমাদের উন্নত হতে সাহায্য করে</h2>
      <p>পরামর্শ, অভিযোগ বা সেবার অভিজ্ঞতা সরাসরি STTC-কে জানান। নাম ও যোগাযোগের তথ্য ঐচ্ছিক।</p>
      <ul>
        <li>আপনার বার্তা দায়িত্বপ্রাপ্ত প্রতিষ্ঠানের কাছে জমা হবে।</li>
        <li>জমা দেওয়ার পর একটি Reference ID পাবেন।</li>
        <li>এখানে NID, পাসওয়ার্ড বা ব্যাংক তথ্য দেবেন না।</li>
      </ul>
      <div className="feedback-privacy"><strong>গোপনীয়তা</strong><span>পাবলিক ব্যবহারকারীরা জমা দেওয়া অভিযোগ বা অন্য কারও তথ্য দেখতে পারবেন না।</span></div>
    </div>

    <form className="feedback-form-card" onSubmit={handleSubmit}>
      <div className="feedback-form-heading">
        <span className="public-card-number">STTC / FEEDBACK DESK</span>
        <h2>মতামত জমা দিন</h2>
        <p>Submit feedback or complaint</p>
      </div>
      {state === "success" ? <div className="feedback-success" role="status" aria-live="polite">
        <span aria-hidden="true">✓</span>
        <h3>আপনার মতামত জমা হয়েছে</h3>
        <p>ধন্যবাদ। আপনার বার্তা STTC-এর কাছে নিরাপদে জমা হয়েছে।</p>
        {submissionCode && <p className="feedback-reference">Reference ID: <strong>{submissionCode}</strong></p>}
        <button type="button" className="feedback-submit" onClick={() => { setState("idle"); setMessage(""); }}>আরেকটি মতামত দিন</button>
      </div> : <>
        <label className="feedback-field">মতামতের ধরন <span>Feedback type</span>
          <select value={category} onChange={event => setCategory(event.target.value)} required>
            <option value="suggestion">পরামর্শ / Suggestion</option>
            <option value="complaint">অভিযোগ / Complaint</option>
            <option value="service">সেবার অভিজ্ঞতা / Service experience</option>
            <option value="other">অন্যান্য / Other</option>
          </select>
        </label>
        <div className="feedback-two-fields">
          <label className="feedback-field">নাম <span>Optional</span><input name="fullName" type="text" maxLength={100} autoComplete="name" placeholder="আপনার নাম" /></label>
          <label className="feedback-field">যোগাযোগ <span>Email or phone · Optional</span><input name="contact" type="text" maxLength={254} autoComplete="email" placeholder="ইমেইল বা মোবাইল নম্বর" /></label>
        </div>
        <label className="feedback-field">বিস্তারিত লিখুন <span>Details · 10–3000 characters</span>
          <textarea name="message" required minLength={10} maxLength={3000} rows={7} placeholder="আপনার মতামত বা অভিযোগ বিস্তারিত লিখুন..." />
        </label>
        <label className="feedback-consent"><input type="checkbox" name="consent" required /><span>আমি সম্মতি দিচ্ছি যে STTC আমার পাঠানো তথ্য মতামত/অভিযোগ পর্যালোচনার জন্য ব্যবহার করতে পারবে।</span></label>
        <label className="feedback-honeypot" aria-hidden="true">Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
        {state === "error" && <p className="feedback-error" role="alert">{message}</p>}
        <button className="feedback-submit" type="submit" disabled={state === "submitting"}>{state === "submitting" ? "জমা হচ্ছে…" : "মতামত জমা দিন / Submit feedback"} <span aria-hidden="true">↗</span></button>
        <p className="feedback-form-footnote">জমা দিতে সমস্যা হলে <a href="/contact">যোগাযোগ পেজ</a> দেখুন।</p>
      </>}
    </form>
  </section>;
}
