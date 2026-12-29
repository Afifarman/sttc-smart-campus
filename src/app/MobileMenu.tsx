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
        <a href="#features" onClick={closeMenu}>সুবিধাসমূহ</a>
        <a href="#about" onClick={closeMenu}>প্রতিষ্ঠান</a>
        <a href="#about" onClick={closeMenu}>যোগাযোগ</a>
      </div>
    </details>
  );
}
