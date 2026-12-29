import Link from "next/link";

const highlights = [
  {
    number: "01",
    title: "শিক্ষার্থী ব্যবস্থাপনা",
    description: "শিক্ষার্থীর প্রোফাইল, উপস্থিতি ও অগ্রগতি এক জায়গায়।"
  },
  {
    number: "02",
    title: "কোর্স ও ক্লাস",
    description: "কোর্স, ক্লাস রুটিন এবং প্রশিক্ষকের তথ্য সহজে পরিচালনা।"
  },
  {
    number: "03",
    title: "ভর্তি ও আবেদন",
    description: "অনলাইন ভর্তি আবেদন এবং আবেদন-অবস্থা পর্যবেক্ষণ।"
  }
];

export default function Home() {
  return (
    <main>
      <nav className="nav wrap" aria-label="প্রধান নেভিগেশন">
        <Link className="brand" href="/" aria-label="STTC Smart Campus home">
          <span className="brand-mark">S</span>
          <span>STTC <small>SMART CAMPUS</small></span>
        </Link>
        <div className="nav-links">
          <a href="#features">সুবিধাসমূহ</a>
          <a href="#about">প্রতিষ্ঠান</a>
          <a className="nav-cta" href="#about">যোগাযোগ</a>
        </div>
        <details className="mobile-menu">
          <summary aria-label="মেনু খুলুন">মেনু</summary>
          <div className="mobile-menu-panel">
            <a href="#features">সুবিধাসমূহ</a>
            <a href="#about">প্রতিষ্ঠান</a>
            <a href="#about">যোগাযোগ</a>
          </div>
        </details>
      </nav>

      <section className="hero wrap">
        <div className="hero-copy">
          <span className="eyebrow"><span className="pulse" /> DIGITAL CAMPUS PLATFORM</span>
          <h1>শিক্ষার পথে<br /><em>আরও এক ধাপ</em><br />এগিয়ে।</h1>
          <p className="lead">Success Technical Training Center-এর জন্য একটি আধুনিক, সহজ ও সমন্বিত স্মার্ট ক্যাম্পাস অভিজ্ঞতা।</p>
          <div className="hero-actions">
            <a className="primary-btn" href="#features">প্ল্যাটফর্ম পরিচিতি <span>↗</span></a>
            <a className="text-link" href="#about">আমাদের সম্পর্কে</a>
          </div>
          <div className="hero-note"><span className="note-line" /> BANGLA + ENGLISH · BUILT FOR LEARNING</div>
        </div>
        <div className="hero-art" role="img" aria-label="Abstract digital campus illustration">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="glass-card card-top"><span className="mini-icon">✦</span><span>LEARN<br /><b>GROW</b></span></div>
          <div className="campus-core">
            <div className="core-ring" />
            <div className="core-symbol">S</div>
            <span className="core-caption">SMART<br />CAMPUS</span>
          </div>
          <div className="glass-card card-bottom"><span className="status-dot" /> ONE CAMPUS<br /><b>CONNECTED</b></div>
          <div className="art-label">STTC / RANGPUR</div>
        </div>
      </section>

      <section className="ticker" aria-label="STTC learning message"><div>LEARN WITH PURPOSE <span>✳</span> BUILD YOUR FUTURE <span>✳</span> SKILLS FOR TOMORROW <span>✳</span> STTC SMART CAMPUS <span>✳</span></div></section>

      <section className="features wrap" id="features">
        <div className="section-heading">
          <div><span className="eyebrow">THE FOUNDATION</span><h2>একটি ক্যাম্পাস।<br /><em>সম্ভাবনার নতুন দিগন্ত।</em></h2></div>
          <p>শিক্ষার্থী, প্রশিক্ষক ও প্রশাসনিক কার্যক্রমকে একটি নির্ভরযোগ্য ডিজিটাল প্ল্যাটফর্মে যুক্ত করার ভিত্তি।</p>
        </div>
        <div className="feature-grid">
          {highlights.map((item) => (
            <article className="feature-card" key={item.number}>
              <span className="feature-number">{item.number}</span>
              <div className="feature-arrow" aria-hidden="true">↗</div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about wrap" id="about">
        <div className="about-mark" aria-hidden="true">ST<span>TC</span></div>
        <div><span className="eyebrow">SUCCESS TECHNICAL TRAINING CENTER</span><h2>দক্ষতা গড়ি,<br /><em>আগামীর পথে চলি।</em></h2><p>রংপুরের STTC-এর শিক্ষা ও প্রশিক্ষণ কার্যক্রমকে আরও সংগঠিত করতে স্মার্ট ক্যাম্পাসের এই ভিত্তি তৈরি করা হচ্ছে।</p></div>
      </section>

      <footer className="footer wrap">
        <Link className="brand" href="/"><span className="brand-mark">S</span><span>STTC <small>SMART CAMPUS</small></span></Link>
        <span>© {new Date().getFullYear()} STTC · Rangpur</span>
        <span>Designed for learning.</span>
      </footer>
    </main>
  );
}
