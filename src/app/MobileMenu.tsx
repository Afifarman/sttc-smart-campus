"use client";

import { useRef } from "react";

export default function MobileMenu() {
  const menuRef = useRef<HTMLDetailsElement>(null);
  function closeMenu() { if (menuRef.current) menuRef.current.open = false; }
  const links = [
    ["/about", "প্রতিষ্ঠান"], ["/courses", "কোর্সসমূহ"], ["/admission", "অনলাইন ভর্তি"],
    ["/notices", "নোটিশ"], ["/virtual-campus", "ভার্চুয়াল ক্যাম্পাস"],
    ["/results", "ফলাফল ও যাচাই"], ["/student", "স্টুডেন্ট পোর্টাল"],
    ["/admin", "অফিস ERP"], ["/contact", "যোগাযোগ"]
  ];
  return <details className="mobile-menu" ref={menuRef}>
    <summary aria-label="মেনু খুলুন">মেনু</summary>
    <div className="mobile-menu-panel">{links.map(([href, label]) =>
      <a key={href} href={href} onClick={closeMenu}>{label}</a>
    )}</div>
  </details>;
}
