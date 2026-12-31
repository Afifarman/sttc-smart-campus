import Link from "next/link";
import BrandMark from "./BrandMark";
import FeedbackForm from "./FeedbackForm";

export type SectionKey = "about" | "courses" | "admission" | "notices" | "results" | "gallery" | "virtual-tour" | "feedback" | "contact";

const content: Record<SectionKey, {eyebrow:string;title:string;intro:string;items:[string,string][];note:string;cta:string;href:string}> = {
  about: {
    eyebrow:"ABOUT THE INSTITUTE",
    title:"প্রতিষ্ঠান সম্পর্কে",
    intro:"Success Technical Training Center (STTC), Rangpur-এর পরিচিতি, প্রশিক্ষণ পরিবেশ, জনবল ও অনুমোদন-সংক্রান্ত তথ্য এখানে পর্যায়ক্রমে প্রকাশ করা হবে।",
    items:[["প্রতিষ্ঠানের ইতিহাস","প্রতিষ্ঠানের প্রতিষ্ঠা, লক্ষ্য, ভিশন ও মিশন।"],["অবকাঠামো","শ্রেণিকক্ষ, ব্যবহারিক প্রশিক্ষণ সুবিধা ও ল্যাবের পরিচিতি।"],["পরিচালনা পর্ষদ","পরিচালক ও দায়িত্বপ্রাপ্ত কর্মকর্তাদের যাচাইকৃত পরিচিতি।"],["Trainers & Assessors","প্রশিক্ষক ও অ্যাসেসরদের যোগ্যতা, ট্রেড ও অনুমোদিত দায়িত্ব।"],["NSDA Documents","যাচাইকৃত নিবন্ধন, অ্যাক্রেডিটেশন ও অনুমোদন সনদ।"]],
    note:"NSDA নিবন্ধন নম্বর, অনুমোদনের মেয়াদ ও সনদের কপি প্রতিষ্ঠান থেকে যাচাই করে প্রকাশ করতে হবে।",
    cta:"কোর্সসমূহ দেখুন",href:"/courses"
  },
  courses: {
    eyebrow:"COURSES & TRADES",
    title:"কোর্স ও ট্রেডসমূহ",
    intro:"প্রশিক্ষণ ট্রেড, NSDA লেভেল, মেয়াদ, যোগ্যতা ও সিলেবাস—প্রতিটি ব্যাচের অনুমোদিত তথ্য অনুযায়ী প্রকাশ করা হবে।",
    items:[["Retail Sales Operations","Retail operations, customer care, product handling and sales practice."],["IT Support","Computer fundamentals, troubleshooting and IT support practice."],["Food & Beverage Production","Food preparation, hygiene and food-service operations."],["Plumbing","Pipe fitting, plumbing tools, installation and safety practice."],["Food & Beverage Service","Guest service, table setup and hospitality operations."],["Block Batik & Screen Printing","Textile design, printing methods and practical production."]],
    note:"কোর্সের মেয়াদ, NSDA Level 1/2/3, ভর্তি যোগ্যতা, সিলেবাস ও SUTP/সরকারি প্রকল্পের ব্যাচের তথ্য প্রকাশের আগে যাচাই করতে হবে।",
    cta:"ভর্তির তথ্য",href:"/admission"
  },
  admission: {
    eyebrow:"ONLINE ADMISSION",
    title:"অনলাইন ভর্তি",
    intro:"ভর্তির আবেদন প্রক্রিয়া, প্রয়োজনীয় কাগজপত্র এবং আবেদন জমার পরবর্তী ধাপ সম্পর্কে তথ্য।",
    items:[["ব্যক্তিগত তথ্য","শিক্ষার্থীর নাম, জন্মতারিখ, যোগাযোগ নম্বর ও ঠিকানা।"],["কোর্স নির্বাচন","অনুমোদিত ট্রেড, লেভেল ও চলমান ব্যাচ নির্বাচন।"],["পরিচয়পত্র","NID অথবা জন্ম নিবন্ধনের কপি (PDF/JPG)।"],["শিক্ষাগত সনদ","সর্বশেষ শিক্ষাগত যোগ্যতার সনদ/মার্কশিট।"],["ছবি","সাম্প্রতিক পাসপোর্ট সাইজের ছবি।"],["আবেদন স্লিপ","আবেদন জমা ও যাচাইয়ের পর আবেদন নম্বরসহ কনফার্মেশন স্লিপ।"]],
    note:"নিরাপদ ব্যক্তিগত ডকুমেন্ট আপলোড, আবেদন সংরক্ষণ ও স্লিপ তৈরির জন্য private storage ও database সংযোগ প্রয়োজন। সংযোগ সম্পন্ন না হওয়া পর্যন্ত এই পোর্টালে সংবেদনশীল নথি আপলোড করবেন না।",
    cta:"কোর্স দেখুন",href:"/courses"
  },
  notices: {
    eyebrow:"NOTICE BOARD",
    title:"নোটিশ বোর্ড",
    intro:"ভর্তি বিজ্ঞপ্তি, ক্লাস রুটিন, ব্যাচের সময়সূচি, মূল্যায়ন ও গুরুত্বপূর্ণ প্রাতিষ্ঠানিক ঘোষণা।",
    items:[["ভর্তি বিজ্ঞপ্তি","চলমান ব্যাচের আবেদন শুরুর/শেষের তারিখ ও যোগ্যতা।"],["ক্লাস রুটিন","ট্রেড ও ব্যাচভিত্তিক ক্লাসের দিন, সময় ও কক্ষ।"],["Assessment Notice","NSDA মূল্যায়নের তারিখ, রিপোর্টিং সময় ও নির্দেশনা।"],["প্রাতিষ্ঠানিক ঘোষণা","ছুটি, সভা, প্রশিক্ষণ কার্যক্রম ও অন্যান্য ঘোষণা।"]],
    note:"এখানে কোনো কাল্পনিক নোটিশ বা PDF প্রকাশ করা হয়নি। অফিস থেকে অনুমোদিত নোটিশ ও PDF যুক্ত হলে সেগুলো তালিকাভুক্ত হবে।",
    cta:"ফলাফল দেখুন",href:"/results"
  },
  results: {
    eyebrow:"ASSESSMENT RESULTS",
    title:"ফলাফল ও সার্টিফিকেট যাচাই",
    intro:"শিক্ষার্থীর রোল, ব্যাচ বা সার্টিফিকেট নম্বর দিয়ে প্রকাশিত ফলাফল যাচাইয়ের ব্যবস্থা।",
    items:[["Assessment Result","অনুমোদিত মূল্যায়নের ফলাফল প্রকাশ ও ফলাফল-সংক্রান্ত নির্দেশনা।"],["Certificate Verification","সার্টিফিকেট নম্বর দিয়ে উত্তীর্ণ শিক্ষার্থীর সীমিত তথ্য যাচাই।"],["Result Privacy","প্রকাশযোগ্য ফলাফল ছাড়া NID, জন্মতারিখ বা ব্যক্তিগত তথ্য দেখানো হবে না।"]],
    note:"NSDA/প্রতিষ্ঠানের যাচাইকৃত ফলাফল ডেটা ও অনুমোদিত verification process সংযুক্ত না হওয়া পর্যন্ত কোনো ফলাফল বা সার্টিফিকেটকে verified দেখানো হবে না।",
    cta:"যোগাযোগ করুন",href:"/contact"
  },
  gallery: {
    eyebrow:"CAMPUS LIFE",
    title:"গ্যালারি ও সফলতার গল্প",
    intro:"প্রশিক্ষণ, ব্যবহারিক ক্লাস, অ্যাসেসমেন্ট, সনদ বিতরণ ও অ্যালামনাইদের অভিজ্ঞতা।",
    items:[["Training Sessions","ক্লাসরুম ও ব্যবহারিক প্রশিক্ষণের ছবি।"],["Assessment & Events","মূল্যায়ন, কর্মশালা ও সনদ বিতরণ অনুষ্ঠান।"],["Alumni Stories","শিক্ষার্থীর সম্মতি ও যাচাইকৃত তথ্যের ভিত্তিতে সফলতার গল্প।"]],
    note:"শিক্ষার্থীর ছবি, ভিডিও বা চাকরির তথ্য প্রকাশের আগে লিখিত সম্মতি নিতে হবে।",
    cta:"ভার্চুয়াল ল্যাব ট্যুর",href:"/virtual-tour"
  },
  "virtual-tour": {
    eyebrow:"VIRTUAL CAMPUS",
    title:"ভার্চুয়াল ক্যাম্পাস ও ল্যাব ট্যুর",
    intro:"প্রশিক্ষণ কেন্দ্রের শ্রেণিকক্ষ, কম্পিউটার ল্যাব, ব্যবহারিক ল্যাব ও অন্যান্য সুবিধা অনলাইনে ঘুরে দেখুন।",
    items:[["Classrooms","শ্রেণিকক্ষের ছবি ও ভিডিও ওয়াক-থ্রু।"],["Computer / IT Lab","কম্পিউটার ও IT practical setup।"],["Practical Training Labs","ট্রেডভিত্তিক যন্ত্রপাতি, টুলস ও নিরাপত্তা ব্যবস্থা।"],["360° Tour","উপযুক্ত 360-degree ছবি/ভিডিও দিয়ে ভার্চুয়াল ভিজিট।"]],
    note:"প্রতিষ্ঠানের আসল ল্যাবের ছবি/ভিডিও সরবরাহ ও যাচাই হলে এখানে যুক্ত হবে; বর্তমানে কোনো কৃত্রিম ল্যাব-দৃশ্যকে STTC-এর বাস্তব ছবি হিসেবে দেখানো হচ্ছে না।",
    cta:"গ্যালারি দেখুন",href:"/gallery"
  },
  feedback: {
    eyebrow:"FEEDBACK & COMPLAINT",
    title:"অভিযোগ ও পরামর্শ",
    intro:"প্রশিক্ষণার্থী, অভিভাবক ও সেবাগ্রহীতাদের মতামত, পরামর্শ বা অভিযোগ গ্রহণের জন্য নিরাপদ চ্যানেল।",
    items:[["পরামর্শ","প্রশিক্ষণ, ক্লাস, ল্যাব বা সেবা উন্নয়নের প্রস্তাব।"],["অভিযোগ","সেবা, আচরণ, নিরাপত্তা বা প্রশাসনিক বিষয়ে অভিযোগ।"],["গোপনীয়তা","অভিযোগের বিবরণ অনুমোদিত দায়িত্বপ্রাপ্ত ব্যক্তিরাই দেখতে পারবেন।"]],
    note:"গোপনীয় অভিযোগ গ্রহণ ও ট্র্যাকিং চালু করতে নিরাপদ database, access control এবং দায়িত্বপ্রাপ্ত কর্মকর্তা নির্ধারণ করতে হবে।",
    cta:"যোগাযোগ",href:"/contact"
  },
  contact: {
    eyebrow:"CONTACT & SUPPORT",
    title:"যোগাযোগ ও সহায়তা",
    intro:"Success Technical Training Center (STTC), Rangpur-এর সঙ্গে যোগাযোগের জন্য যাচাইকৃত অফিস তথ্য এখানে প্রকাশ করা হবে।",
    items:[["প্রতিষ্ঠান","Success Technical Training Center (STTC)"],["ঠিকানা","Rangpur, Bangladesh"],["WhatsApp Support","প্রতিষ্ঠানের যাচাইকৃত WhatsApp নম্বর যুক্ত হলে চ্যাট বাটন সক্রিয় হবে।"],["Smart FAQ","ভর্তি, কোর্স, ক্লাস ও মূল্যায়ন বিষয়ে বাংলা/English FAQ।"]],
    note:"ভুল ফোন নম্বর, ঠিকানা, Google Maps pin বা WhatsApp link প্রকাশ এড়াতে অফিস থেকে তথ্য নিশ্চিত না হওয়া পর্যন্ত placeholder রাখা হয়েছে।",
    cta:"ভর্তি তথ্য",href:"/admission"
  }
};

const nav:[string,string][] = [["/about","প্রতিষ্ঠান"],["/courses","কোর্সসমূহ"],["/admission","অনলাইন ভর্তি"],["/notices","নোটিশ"],["/results","ফলাফল"],["/virtual-tour","ল্যাব ট্যুর"],["/gallery","গ্যালারি"],["/feedback","অভিযোগ"],["/contact","যোগাযোগ"]];

export default function PublicSection({section}:{section:SectionKey}) {
  const page=content[section];
  return <main className="public-shell">
    <header className="public-header"><div className="public-header-inner"><Link href="/" className="public-brand"><BrandMark/><span>STTC <small>SMART CAMPUS</small></span></Link><nav aria-label="পাবলিক নেভিগেশন">{nav.map(([href,label])=><Link key={href} href={href}>{label}</Link>)}</nav><Link className="public-apply" href="/admission">আবেদন করুন ↗</Link></div></header>
    <section className="public-hero"><div className="public-container"><p className="public-eyebrow">{page.eyebrow} · STTC RANGPUR</p><h1>{page.title}</h1><p>{page.intro}</p><div className="public-crumb"><Link href="/">হোম</Link><span>/</span><span>{page.title}</span></div></div></section>
    <section className="public-content public-container">{section === "feedback" ? <FeedbackForm /> : section === "contact" ? <>
      <div className="contact-card-grid">
        <article className="public-card contact-card">
          <span className="public-card-number">01 / ABOUT</span>
          <h2>প্রতিষ্ঠানের পরিচিতি</h2>
          <p><strong>Success Technical Training Center</strong><br/><span lang="bn">সাকসেস টেকনিক্যাল ট্রেনিং সেন্টার</span></p>
          <dl className="contact-facts">
            <div><dt>STP Type</dt><dd>Solo</dd></div>
            <div><dt>Ownership</dt><dd>Private</dd></div>
            <div><dt>Established</dt><dd>2018</dd></div>
            <div><dt>Location</dt><dd>Urban</dd></div>
          </dl>
        </article>
        <article className="public-card contact-card">
          <span className="public-card-number">02 / ADDRESS</span>
          <h2>অফিসের ঠিকানা</h2>
          <p>Holding No-10216, House No-197, Road No-01, Salbon Mistri Para, Indra More, Rangpur Sadar, Rangpur, Bangladesh.</p>
          <a className="public-card-action" href="https://www.google.com/maps/search/?api=1&query=Holding%20No-10216%2C%20House%20No-197%2C%20Road%20No-01%2C%20Salbon%20Mistri%20Para%2C%20Indra%20More%2C%20Rangpur%20Sadar%2C%20Rangpur%2C%20Bangladesh" target="_blank" rel="noopener noreferrer">Google Maps-এ দিকনির্দেশনা <span aria-hidden="true">↗</span></a>
        </article>
        <article className="public-card contact-card">
          <span className="public-card-number">03 / CONTACT</span>
          <h2>যোগাযোগ</h2>
          <dl className="contact-links">
            <div><dt>Email</dt><dd><a href="mailto:sttc.rangpuroffice@gmail.com">sttc.rangpuroffice@gmail.com</a></dd></div>
            <div><dt>Registered Email</dt><dd><a href="mailto:sttc.rangpuroffice@gmail.com">sttc.rangpuroffice@gmail.com</a></dd></div>
            <div><dt>Phone</dt><dd><a href="tel:+8801575347386">+8801575347386</a></dd></div>
          </dl>
        </article>
        <article className="public-card contact-card">
          <span className="public-card-number">04 / MANAGEMENT</span>
          <h2>প্রধান / পরিচালক</h2>
          <p><strong>Md. Mominul Islam</strong><br/>Director</p>
          <a className="contact-phone-link" href="tel:+8801575347386">কল করুন · +8801575347386</a>
        </article>
      </div>
      <section className="contact-map-section" aria-labelledby="contact-map-title">
        <div className="contact-map-heading">
          <div><span className="public-eyebrow">FIND OUR CAMPUS</span><h2 id="contact-map-title">STTC Google Maps Location</h2><p>Salbon Mistri Para, Indra More, Rangpur Sadar, Rangpur</p></div>
          <a className="public-card-action" href="https://www.google.com/maps/search/?api=1&query=Holding%20No-10216%2C%20House%20No-197%2C%20Road%20No-01%2C%20Salbon%20Mistri%20Para%2C%20Indra%20More%2C%20Rangpur%20Sadar%2C%20Rangpur%2C%20Bangladesh" target="_blank" rel="noopener noreferrer">Open in Google Maps <span aria-hidden="true">↗</span></a>
        </div>
        <div className="contact-map-frame"><iframe title="Success Technical Training Center location map" src="https://www.google.com/maps?q=Holding%20No-10216%2C%20House%20No-197%2C%20Road%20No-01%2C%20Salbon%20Mistri%20Para%2C%20Indra%20More%2C%20Rangpur%20Sadar%2C%20Rangpur%2C%20Bangladesh&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
      </section>
      <section className="contact-community" aria-labelledby="contact-community-title">
        <div><span className="public-eyebrow">STAY CONNECTED</span><h2 id="contact-community-title">WhatsApp Community</h2><p>প্রতিষ্ঠানের WhatsApp কমিউনিটিতে যুক্ত থাকুন।</p></div>
        <div className="contact-community-actions">
          <a className="public-card-action" href="https://chat.whatsapp.com/HPDF4rWjRQ35XJIrbEkLql" target="_blank" rel="noopener noreferrer">WhatsApp Group 1 <span aria-hidden="true">↗</span></a>
          <a className="public-card-action" href="https://chat.whatsapp.com/CzuA5nSfvmyA6Ac1kSPvB8" target="_blank" rel="noopener noreferrer">WhatsApp Group 2 <span aria-hidden="true">↗</span></a>
        </div>
      </section>
      <aside className="public-note"><strong>অফিসিয়াল তথ্য</strong><p>প্রদত্ত ঠিকানার ভিত্তিতে Google Maps-এ লোকেশন সার্চ করা হচ্ছে। Google-এর map pin বা নির্দিষ্ট building match অফিস থেকে যাচাই করে নেওয়া উচিত।</p></aside>
    </> : section === "results" ? <><div className="results-status" role="status" aria-live="polite"><span className="results-status-icon" aria-hidden="true">i</span><div><span className="public-eyebrow">RESULT SERVICE STATUS</span><h2>অনলাইন ফলাফল যাচাই এখনো চালু হয়নি</h2><p>এই মুহূর্তে STTC-এর কোনো যাচাইকৃত প্রকাশিত ফলাফল ডেটাবেস এই পেজে সংযুক্ত নেই। তাই এখানে রোল, ব্যাচ বা সার্টিফিকেট নম্বর দিয়ে ফলাফল খোঁজার সুবিধা দেওয়া হচ্ছে না।</p></div></div><div className="public-card-grid">{page.items.map(([title,description],i)=><article className="public-card" key={title}><span className="public-card-number">0{i+1}</span><h2>{title}</h2><p>{description}</p></article>)}</div><aside className="public-note"><strong>গোপনীয়তা ও যাচাই</strong><p>ফলাফল প্রকাশের আগে প্রতিষ্ঠানের অনুমোদিত রেকর্ড যাচাই করা হবে। এখানে NID, জন্মতারিখ, ফোন নম্বর বা অন্য ব্যক্তিগত তথ্য জমা দেবেন না। NSDA অনুমোদনপত্রকে শিক্ষার্থীর পরীক্ষার ফলাফল বা সার্টিফিকেট হিসেবে গণ্য করা হয় না।</p></aside><div className="results-actions"><Link className="public-card-action" href="/student/login">শিক্ষার্থী পোর্টালে লগইন ↗</Link><Link className="public-card-action" href="/contact">অফিসে যোগাযোগ ↗</Link></div></> : <><div className="public-card-grid">{page.items.map(([title,description],i)=><article className="public-card" key={title}><span className="public-card-number">0{i+1}</span><h2>{title}</h2><p>{description}</p>{section === "courses" && <Link className="public-card-action" href={`/admission?course=${encodeURIComponent(title)}`}>এই কোর্সে আবেদন করুন <span aria-hidden="true">↗</span></Link>}</article>)}</div><aside className="public-note"><strong>তথ্য ও বাস্তবায়ন নোট</strong><p>{page.note}</p></aside></>}<div className="public-cta"><div><span className="public-eyebrow">STTC SMART CAMPUS</span><h2>আরও জানতে আমাদের সঙ্গে যোগাযোগ করুন।</h2></div><Link href={page.href}>{page.cta} ↗</Link></div></section>
    <footer className="public-footer"><div className="public-container"><Link href="/">STTC Smart Campus</Link><span>Success Technical Training Center · Rangpur, Bangladesh</span><Link href="/platform">সম্পূর্ণ ডিজিটাল ক্যাম্পাস পরিকল্পনা ↗</Link></div></footer>
  </main>;
}
