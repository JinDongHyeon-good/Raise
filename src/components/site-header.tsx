"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BUSINESS, SITE_NAME, smsUrl, storeUrl } from "@/lib/site";
import { MenuIcon, SmsIcon } from "./icons";

/** 휴대폰 메뉴에만 더 보여 주는 화면 */
const MORE = [
  { href: "/seoul", label: "서울 픽업·퀵" },
  { href: "/faq", label: "자주 묻는 질문" },
  { href: "/contact", label: "문의·사업자 정보" },
];
const NAV = [
  { href: "/products", label: "풍선 상품" },
  { href: "/occasions", label: "행사별 풍선" },
  { href: "/phrases", label: "문구 모음" },
  { href: "/guide", label: "만들기·보관법" },
  { href: "/order", label: "주문 안내" },
];

export function SiteHeader() {
  const path = usePathname();
  // 메뉴를 연 화면의 주소를 기억해 두면, 다른 화면으로 옮겼을 때 저절로 닫힌다
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenAt(null); };
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [open]);
  // 내리면 헤더를 숨기고 올리면 다시 보인다. 움직임은 globals.css 의 [data-bars] 가 맡는다
  useEffect(() => {
    const root = document.documentElement;
    const show = () => { delete root.dataset.bars; };
    show();
    if (open) return;
    // 화면 끝에서 튕기는 움직임은 방향으로 치지 않는다
    const at = () => Math.min(Math.max(scrollY, 0), root.scrollHeight - innerHeight);
    let last = at();
    const onScroll = () => {
      const y = at();
      if (y < 80) show();
      else if (Math.abs(y - last) < 8) return;
      else if (y > last) root.dataset.bars = "hidden";
      else show();
      last = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); show(); };
  }, [open, path]);
  const link = (n: { href: string; label: string }) => (
    <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? "page" : undefined} onClick={() => setOpenAt(null)}>
      {n.label}
    </Link>
  );
  return (
    <header className="site-header">
      <div className="bar">
        <Link href="/" className="brand" aria-label={`${SITE_NAME} 홈`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.webp" alt="" width={44} height={38} fetchPriority="high" />
          {SITE_NAME}
        </Link>
        <nav className="nav" aria-label="주요 메뉴">{NAV.map(link)}</nav>
        <a className="header-phone" href={smsUrl()} aria-label={`문자 문의 ${BUSINESS.phone}`}>
          <SmsIcon size={18} /> <span>{BUSINESS.phone}</span>
        </a>
        <a className="btn btn-rose" href={storeUrl("header")} target="_blank" rel="noopener">스토어에서 주문</a>
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "메뉴 닫기" : "메뉴 열기"} onClick={() => setOpenAt(open ? null : path)}>
          <MenuIcon open={open} />
        </button>
      </div>
      {open && <>
        <div className="menu-back" onClick={() => setOpenAt(null)} />
        <nav id="mobile-nav" className="mobile-nav" aria-label="모바일 메뉴">{[...NAV, ...MORE].map(link)}</nav>
      </>}
    </header>
  );
}
