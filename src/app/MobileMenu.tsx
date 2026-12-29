"use client";

import { useRef } from "react";

export default function MobileMenu() {
  const menuRef = useRef<HTMLDetailsElement>(null);

  function closeMenu() {
    if (menuRef.current) {
      menuRef.current.open = false;
    }
  }

  return (
    <details className="mobile-menu" ref={menuRef}>
      <summary aria-label="মেনু খুলুন">মেনু</summary>
      <div className="mobile-menu-panel">
        <a href="/platform" onClick={closeMenu}>ডিজিটাল ক্যাম্পাস</a>
        <a href="/about" onClick={closeMenu}>প্রতিষ্ঠান</a><a href="/courses" onClick={closeMenu}>কোর্সসমূহ</a><a href="/admission" onClick={closeMenu}>অনলাইন ভর্তি</a><a href="/notices" onClick={closeMenu}>নোটিশ</a><a href="/results" onClick={closeMenu}>ফলাফল</a><a href="/virtual-tour" onClick={closeMenu}>ল্যাব ট্যুর</a><a href="/gallery" onClick={closeMenu}>গ্যালারি</a><a href="/feedback" onClick={closeMenu}>অভিযোগ ও পরামর্শ</a><a href="/contact" onClick={closeMenu}>যোগাযোগ</a><a href="/student/login" onClick={closeMenu}>শিক্ষার্থী লগইন</a>
      </div>
    </details>
  );
}
