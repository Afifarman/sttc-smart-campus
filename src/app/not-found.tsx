import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <p>404</p>
      <h1>পৃষ্ঠাটি পাওয়া যায়নি</h1>
      <Link href="/">হোম পেজে ফিরে যান</Link>
    </main>
  );
}
