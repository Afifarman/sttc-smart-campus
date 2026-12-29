import Link from "next/link";
import MobileMenu from "./MobileMenu";
import BrandMark from "../components/BrandMark";
import Icon from "../components/Icon";

const courses = [
  { name: "Retail Sales Operations", category: "BUSINESS & RETAIL", description: "Retail operations, customer care, product handling and sales practice.", image: "course-sales" },
  { name: "IT Support", category: "ICT & TECHNOLOGY", description: "Computer fundamentals, troubleshooting and IT support practice.", image: "course-english" },
  { name: "Food & Beverage Production", category: "HOSPITALITY", description: "Food preparation, hygiene and food-service operations.", image: "course-food" },
  { name: "Plumbing", category: "TECHNICAL TRADES", description: "Pipe fitting, plumbing tools, installation and safety practice.", image: "course-retail" },
  { name: "Food & Beverage Service", category: "HOSPITALITY", description: "Guest service, table setup and hospitality operations.", image: "course-food" },
  { name: "Block Batik & Screen Printing", category: "CREATIVE SKILLS", description: "Textile design, printing methods and practical production.", image: "course-print" }
];

export default function Home() {
  return (
    <main>
      <div className="topline"><div className="container topline-inner"><span>সাকসেস টেকনিক্যাল ট্রেনিং সেন্টার · রংপুর</span><span className="topline-en">SUCCESS TECHNICAL TRAINING CENTER</span></div></div>
      <header className="site-header">
        <div className="container nav">
          <Link className="brand" href="/" aria-label="STTC Smart Campus home">
            <BrandMark />
            <span className="brand-name">STTC <small>SMART CAMPUS</small></span>
          </Link>
          <nav className="desktop-nav" aria-label="প্রধান নেভিগেশন">
            <Link href="/about">প্রতিষ্ঠান</Link><Link href="/courses">কোর্সসমূহ</Link><Link href="/admission">অনলাইন ভর্তি</Link><Link href="/notices">নোটিশ</Link><Link href="/platform">ডিজিটাল ক্যাম্পাস</Link><Link href="/contact">যোগাযোগ</Link><Link href="/student/login">শিক্ষার্থী লগইন</Link>
          </nav>
          <Link className="header-action" href="/admission">অনলাইন ভর্তি <Icon name="arrow-up-right" /></Link>
          <MobileMenu />
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="kicker"><span className="kicker-line" /> দক্ষতা · প্রশিক্ষণ · সম্ভাবনা</div>
            <h1>দক্ষতা শিখুন।<br /><em>নিজের ভবিষ্যৎ</em><br />নিজেই গড়ুন।</h1>
            <p className="hero-description">বাস্তব কাজের উপযোগী দক্ষতা অর্জনের পথে আপনার পাশে Success Technical Training Center, Rangpur.</p>
            <div className="hero-buttons"><a className="button-primary" href="#courses">আমাদের কোর্স দেখুন <Icon name="arrow-right" /></a><a className="button-quiet" href="#about">প্রতিষ্ঠান সম্পর্কে</a></div>
            <div className="hero-footnote"><span className="footnote-rule" /> PRACTICAL LEARNING. REAL-WORLD SKILLS.</div>
          </div>
          <div className="hero-photo" role="img" aria-label="শ্রেণিকক্ষে প্রশিক্ষণ কার্যক্রম">
            <div className="photo-caption"><span className="caption-number">01 /</span><span>LEARNING THAT MOVES YOU FORWARD</span></div>
            <div className="photo-note"><span className="note-mark">“</span><span>শেখার প্রতিটি ধাপ<br /><strong>আগামীর প্রস্তুতি।</strong></span></div>
          </div>
        </div>
      </section>

      <section className="intro-strip" id="about">
        <div className="container intro-grid"><span className="section-index">01 — ABOUT STTC</span><h2>শুধু প্রশিক্ষণ নয়,<br /><em>সামনের পথে প্রস্তুতি।</em></h2><p>রংপুরে অবস্থিত Success Technical Training Center-এ দক্ষতা উন্নয়ন ও ব্যবহারিক শিক্ষাকে গুরুত্ব দিয়ে প্রশিক্ষণ কার্যক্রম পরিচালিত হয়। এই ডিজিটাল ক্যাম্পাস উদ্যোগের লক্ষ্য—প্রতিষ্ঠানের তথ্য ও শিক্ষাসেবা আরও সহজে পৌঁছে দেওয়া।</p></div>
      </section>

      <section className="courses-section" id="courses">
        <div className="container">
          <div className="section-heading"><div><span className="section-index">02 — TRAINING PROGRAMMES</span><h2>আপনার আগ্রহের<br /><em>কোর্সটি খুঁজে নিন।</em></h2></div><p>বিভিন্ন পেশাভিত্তিক বিষয়ে প্রশিক্ষণের সুযোগ। কোর্সের ব্যাচ, সময়সূচি ও ভর্তি-সংক্রান্ত বিস্তারিত তথ্য প্রতিষ্ঠানের কাছ থেকে নিশ্চিত করুন।</p></div>
          <div className="course-grid">
            {courses.map((course, index) => <article className="course-card" key={course.name}>
              <div className={`course-image ${course.image}`} role="img" aria-label={course.name}><span className="course-count">0{index + 1}</span></div>
              <div className="course-info"><span className="course-category">{course.category}</span><h3>{course.name}</h3><p>{course.description}</p><a href="#contact" aria-label={`${course.name} সম্পর্কে যোগাযোগ করুন`}>বিস্তারিত জানুন <Icon name="arrow-up-right" /></a></div>
            </article>)}
          </div>
        </div>
      </section>


      <section className="portal-shortcuts"><div className="container"><div className="portal-shortcuts-heading"><span className="section-index">04 — PUBLIC SERVICES</span><h2>প্রয়োজনীয় সেবা, <em>এক জায়গায়।</em></h2></div><div className="portal-shortcuts-grid"><Link href="/notices"><strong>নোটিশ বোর্ড</strong><span>ভর্তি বিজ্ঞপ্তি ও ক্লাস রুটিন ↗</span></Link><Link href="/results"><strong>ফলাফল</strong><span>Assessment ও certificate তথ্য ↗</span></Link><Link href="/virtual-tour"><strong>ল্যাব ট্যুর</strong><span>ক্যাম্পাস ও ব্যবহারিক সুবিধা ↗</span></Link><Link href="/feedback"><strong>অভিযোগ ও পরামর্শ</strong><span>মতামত জানান ↗</span></Link></div></div></section>
      <section className="journey-section" id="journey">
        <div className="container journey-grid"><div><span className="section-index">03 — YOUR NEXT STEP</span><h2>শুরু হোক<br /><em>আপনার নতুন যাত্রা।</em></h2><p>ভর্তি, কোর্সের যোগ্যতা ও প্রয়োজনীয় কাগজপত্র সম্পর্কে জানতে সরাসরি প্রতিষ্ঠানের সঙ্গে যোগাযোগ করুন।</p><a className="button-light" href="#contact">যোগাযোগের তথ্য <Icon name="arrow-right" /></a></div><div className="journey-photo" role="img" aria-label="শিক্ষার্থীদের দলগত শেখার পরিবেশ"><div className="journey-photo-label">LEARN TOGETHER · GROW TOGETHER</div></div></div>
      </section>

      <footer className="site-footer" id="contact"><div className="container footer-main"><div><Link className="brand brand-footer" href="/"><BrandMark /><span className="brand-name">STTC <small>SMART CAMPUS</small></span></Link><p>সাকসেস টেকনিক্যাল ট্রেনিং সেন্টার<br />রংপুর, বাংলাদেশ</p></div><div className="footer-contact"><span className="section-index">GET IN TOUCH</span><h3>প্রশিক্ষণ সম্পর্কে<br />জানতে যোগাযোগ করুন।</h3><p>প্রতিষ্ঠানের ঠিকানা, ফোন নম্বর ও ভর্তি-সংক্রান্ত তথ্য যাচাই করে এখানে প্রকাশ করা হবে।</p></div><div className="footer-links"><span className="section-index">EXPLORE</span><Link href="/about">প্রতিষ্ঠান</Link><Link href="/courses">কোর্সসমূহ</Link><Link href="/admission">অনলাইন ভর্তি</Link><Link href="/notices">নোটিশ</Link><Link href="/results">ফলাফল</Link><Link href="/contact">যোগাযোগ</Link></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} STTC · RANGPUR</span><span>MADE FOR LEARNING, WITH CARE.</span></div></footer>
    </main>
  );
}
