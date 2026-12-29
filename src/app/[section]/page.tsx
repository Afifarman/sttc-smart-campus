import Link from "next/link";
import { notFound } from "next/navigation";

const modules: Record<string, { title: string; eyebrow: string; intro: string; items: { title: string; detail: string; status: string }[] }> = {
  about: { eyebrow: "ABOUT THE INSTITUTE", title: "প্রতিষ্ঠান সম্পর্কে", intro: "Success Technical Training Center (STTC), Rangpur-এর পরিচিতি, প্রশিক্ষণ পরিবেশ, ব্যবস্থাপনা ও প্রশিক্ষক-সংক্রান্ত যাচাইকৃত তথ্য এখানে প্রকাশ করা হবে।", items: [
    { title: "প্রতিষ্ঠানের ইতিহাস ও অবকাঠামো", detail: "প্রতিষ্ঠানের অনুমোদিত পরিচিতি, শ্রেণিকক্ষ, ওয়ার্কশপ ও ব্যবহারিক প্রশিক্ষণ সুবিধা।", status: "তথ্য সংগ্রহ প্রয়োজন" },
    { title: "পরিচালনা পর্ষদ ও প্রশিক্ষক", detail: "পরিচালক, প্রশিক্ষক ও অ্যাসেসরদের অনুমোদিত পরিচিতি ও যোগ্যতা।", status: "তথ্য সংগ্রহ প্রয়োজন" },
    { title: "NSDA নিবন্ধন ও সনদ", detail: "প্রযোজ্য নিবন্ধন নম্বর, ট্রেড/লেভেল এবং বৈধতার তথ্যসহ নথি প্রকাশ।", status: "অফিসিয়াল নথি প্রয়োজন" }
  ]},
  courses: { eyebrow: "COURSES & PROGRAMMES", title: "কোর্স ও ট্রেডসমূহ", intro: "প্রতিটি ট্রেডের মেয়াদ, NSDA লেভেল, যোগ্যতা, সিলেবাস, ব্যাচ ও ভর্তি-অবস্থা অফিস থেকে যাচাই করে প্রকাশ করা হবে।", items: [
    { title: "Retail Sales Operations", detail: "রিটেইল অপারেশন, কাস্টমার সার্ভিস ও বিক্রয় দক্ষতা।", status: "ট্রেড অনুমোদন ও ব্যাচ নিশ্চিত করতে হবে" },
    { title: "IT Support", detail: "কম্পিউটার, অপারেটিং সিস্টেম, নেটওয়ার্ক ও ব্যবহারিক আইটি সাপোর্ট।", status: "ট্রেড অনুমোদন ও ব্যাচ নিশ্চিত করতে হবে" },
    { title: "Food & Beverage Production", detail: "খাদ্য প্রস্তুতি, স্বাস্থ্যবিধি ও ফুড সার্ভিসের ব্যবহারিক দক্ষতা।", status: "ট্রেড অনুমোদন ও ব্যাচ নিশ্চিত করতে হবে" },
    { title: "Plumbing", detail: "পাইপ, ফিটিংস, ইনস্টলেশন ও নিরাপদ কাজের অনুশীলন।", status: "ট্রেড অনুমোদন ও ব্যাচ নিশ্চিত করতে হবে" }
  ]},
  admission: { eyebrow: "ONLINE ADMISSION", title: "অনলাইন ভর্তি", intro: "অনলাইন আবেদন, প্রয়োজনীয় কাগজপত্র আপলোড, আবেদন নম্বর ও কনফার্মেশন স্লিপ—এসব সুবিধা নিরাপদ সার্ভার ও অ্যাডমিন যাচাইয়ের সঙ্গে চালু করা হবে।", items: [
    { title: "আবেদনকারীর তথ্য", detail: "নাম, জন্মতারিখ, যোগাযোগ, ঠিকানা, পছন্দের ট্রেড ও ব্যাচ।", status: "ফর্ম ও ডাটাবেস ইন্টিগ্রেশন বাকি" },
    { title: "ডকুমেন্ট আপলোড", detail: "ছবি, NID/জন্মনিবন্ধন ও শিক্ষাগত সনদ PDF/JPG।", status: "নিরাপদ ফাইল স্টোরেজ বাকি" },
    { title: "আবেদন ট্র্যাকিং", detail: "আবেদন নম্বর, যাচাইয়ের অবস্থা ও ডাউনলোডযোগ্য স্লিপ।", status: "অ্যাডমিন অনুমোদন workflow বাকি" }
  ]},
  notices: { eyebrow: "NOTICE BOARD", title: "নোটিশ ও ঘোষণা", intro: "ভর্তি বিজ্ঞপ্তি, ক্লাস রুটিন, অ্যাসেসমেন্টের সময়সূচি এবং অফিসিয়াল PDF নোটিশ এক জায়গায় প্রকাশ করা হবে।", items: [
    { title: "ভর্তি বিজ্ঞপ্তি", detail: "নতুন ব্যাচ ও আবেদন-সংক্রান্ত ঘোষণা।", status: "নোটিশ আপলোড ব্যবস্থা বাকি" },
    { title: "ক্লাস রুটিন", detail: "ব্যাচ ও ট্রেডভিত্তিক ক্লাস সূচি।", status: "রুটিন মডিউল বাকি" },
    { title: "অ্যাসেসমেন্ট নোটিশ", detail: "অ্যাসেসমেন্ট তারিখ, নির্দেশনা ও প্রয়োজনীয় কাগজপত্র।", status: "NSDA workflow বাকি" }
  ]},
  "virtual-campus": { eyebrow: "VIRTUAL CAMPUS", title: "ভার্চুয়াল ক্যাম্পাস ও ল্যাব ট্যুর", intro: "ক্লাসরুম, কম্পিউটার ল্যাব, ওয়ার্কশপ ও ব্যবহারিক প্রশিক্ষণ পরিবেশের বাস্তব ছবি, ভিডিও বা ৩৬০° ভিউ দেখানো হবে।", items: [
    { title: "ক্লাসরুম ট্যুর", detail: "শ্রেণিকক্ষ ও শেখার পরিবেশের ছবি/ভিডিও।", status: "প্রতিষ্ঠানের আসল মিডিয়া প্রয়োজন" },
    { title: "প্র্যাকটিক্যাল ল্যাব", detail: "ট্রেডভিত্তিক যন্ত্রপাতি ও ব্যবহারিক কাজের পরিচিতি।", status: "ল্যাবের ছবি ও তালিকা প্রয়োজন" },
    { title: "৩৬০° ক্যাম্পাস ভিউ", detail: "সমর্থিত ডিভাইসে ইন্টার‌্যাক্টিভ প্যানোরামা।", status: "360° ছবি/ভিডিও প্রয়োজন" }
  ]},
  results: { eyebrow: "RESULTS & VERIFICATION", title: "ফলাফল ও সার্টিফিকেট যাচাই", intro: "প্রকাশযোগ্য ফলাফল এবং সার্টিফিকেট যাচাই কেবল অনুমোদিত রেকর্ড থেকে দেখানো হবে; ব্যক্তিগত তথ্যের প্রবেশাধিকার সীমিত থাকবে।", items: [
    { title: "অ্যাসেসমেন্ট ফলাফল", detail: "অনুমোদিত রোল/রেজিস্ট্রেশন নম্বর দিয়ে ফলাফল দেখা।", status: "নিরাপদ ফলাফল ডাটাবেস বাকি" },
    { title: "সার্টিফিকেট যাচাই", detail: "সার্টিফিকেট নম্বর, ট্রেড ও উত্তীর্ণের তথ্য যাচাই।", status: "সার্টিফিকেট ডেটা ও যাচাই workflow বাকি" }
  ]},
  student: { eyebrow: "STUDENT PORTAL", title: "শিক্ষার্থী পোর্টাল", intro: "নিবন্ধিত শিক্ষার্থীরা নিরাপদ লগইনের মাধ্যমে নিজেদের প্রোফাইল, উপস্থিতি, রুটিন, অ্যাসেসমেন্ট, স্টাডি ম্যাটেরিয়াল ও আইডি কার্ড ব্যবহার করতে পারবে।", items: [
    { title: "প্রোফাইল ও উপস্থিতি", detail: "ব্যক্তিগত তথ্য, ব্যাচ, দৈনিক উপস্থিতি ও প্রশিক্ষণ ঘণ্টা।", status: "Authentication ও student database বাকি" },
    { title: "ID Card ও Admit Card", detail: "অনুমোদিত শিক্ষার্থীর QR-সহ প্রিন্টযোগ্য কার্ড।", status: "Approved student record প্রয়োজন" },
    { title: "ই-লাইব্রেরি ও মক টেস্ট", detail: "CS, CBLM, লেকচার শিট ও ট্রেডভিত্তিক কুইজ।", status: "কনটেন্ট ও assessment engine বাকি" },
    { title: "ভাতা ও পেমেন্ট", detail: "ভাতা-স্ট্যাটাস এবং পেমেন্ট রসিদ।", status: "সরকারি প্রকল্পের রেকর্ড/পেমেন্ট provider প্রয়োজন" }
  ]},
  admin: { eyebrow: "INSTITUTE ERP", title: "অফিস ও ERP", intro: "অনুমোদিত অফিস স্টাফের জন্য ব্যাচ, NSDA অ্যাসেসমেন্ট, হাজিরা, ল্যাব, হিসাব, সরকারি প্রকল্প ও রিপোর্টিং এক প্ল্যাটফর্মে পরিচালনা করা হবে।", items: [
    { title: "Batch & NSDA Assessment", detail: "রেজিস্ট্রেশন, অ্যাসেসমেন্ট শিডিউল, অ্যাসেসর ও পরিদর্শক ব্যবস্থাপনা।", status: "ERP database ও role permissions বাকি" },
    { title: "Attendance & Lab Inventory", detail: "প্রশিক্ষণ ঘণ্টা, উপস্থিতির হার, যন্ত্রপাতি ও স্টক রেজিস্টার।", status: "ডেটা মডেল ও workflow বাকি" },
    { title: "Accounts, Stipend & TA/DA", detail: "আয়-ব্যয়, ভাতা শিট, প্রতিনিধির বিল ও অফিসিয়াল ডকুমেন্ট।", status: "হিসাবের নিয়ম ও অনুমোদন workflow বাকি" },
    { title: "Reports, Export & Backup", detail: "মাসিক/প্রকল্প রিপোর্ট, Excel/CSV export ও ব্যাকআপ।", status: "নিরাপদ storage ও backup policy বাকি" }
  ]},
  contact: { eyebrow: "CONTACT & SUPPORT", title: "যোগাযোগ ও সহায়তা", intro: "প্রতিষ্ঠানের যাচাইকৃত ঠিকানা, ফোন, ইমেইল, Google Maps এবং অফিসিয়াল WhatsApp নম্বর যুক্ত করা হবে।", items: [
    { title: "অফিস যোগাযোগ", detail: "Success Technical Training Center, Rangpur.", status: "পূর্ণ ঠিকানা ও ফোন নম্বর নিশ্চিত করতে হবে" },
    { title: "Feedback & Complaint", detail: "শিক্ষার্থী ও অভিভাবকদের মতামত/অভিযোগ গোপনীয়ভাবে জমা দেওয়ার ব্যবস্থা।", status: "নিরাপদ form ও complaint access policy বাকি" },
    { title: "Smart FAQ", detail: "ভর্তি, কোর্স ও সেবা বিষয়ে অনুমোদিত তথ্যভিত্তিক সহায়তা।", status: "FAQ content ও support channel বাকি" }
  ]}
};

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const data = modules[section];
  if (!data) notFound();
  return (
    <main className="portal-page">
      <header className="portal-top"><div className="portal-wrap"><Link href="/" className="portal-brand">STTC <span>SMART CAMPUS</span></Link><Link href="/" className="portal-back">← মূল পাতা</Link></div></header>
      <section className="portal-hero"><div className="portal-wrap"><span className="portal-eyebrow">{data.eyebrow}</span><h1>{data.title}</h1><p>{data.intro}</p></div></section>
      <section className="portal-wrap portal-content"><div className="portal-grid">{data.items.map((item) => <article className="portal-card" key={item.title}><span className="portal-card-mark">STTC / SERVICE</span><h2>{item.title}</h2><p>{item.detail}</p><span className="portal-status">{item.status}</span></article>)}</div><div className="portal-note"><strong>তথ্যের স্বচ্ছতা:</strong> অনুমোদিত নথি, প্রকৃত প্রশিক্ষণ তথ্য ও যাচাইকৃত রেকর্ড ছাড়া কোনো NSDA অনুমোদন, ফলাফল, পরিসংখ্যান বা সেবা চালু আছে বলে দাবি করা হবে না।</div></section>
      <footer className="portal-footer"><div className="portal-wrap">© {new Date().getFullYear()} Success Technical Training Center · Rangpur</div></footer>
    </main>
  );
}
