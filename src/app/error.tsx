"use client";

export default function Error({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="not-found" role="alert">
      <h1>দুঃখিত, একটি সমস্যা হয়েছে।</h1>
      <p>আবার চেষ্টা করুন। সমস্যা চলতে থাকলে পরে যোগাযোগ করুন।</p>
      <button type="button" onClick={() => reset()}>আবার চেষ্টা করুন</button>
    </main>
  );
}
