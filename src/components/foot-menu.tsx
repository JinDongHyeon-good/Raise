"use client";

import Link from "next/link";
import { useState } from "react";

type Column = { title: string; links: { href: string; label: string }[] };

/** 바닥글 메뉴. 넓은 화면에서는 모두 펼쳐 두고, 휴대폰에서는 제목을 눌러 연다. 링크는 접혀 있어도 HTML 에 들어 있다 */
export function FootMenu({ columns }: { columns: Column[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <nav className="foot-card foot-nav" aria-label="바닥글 메뉴">
      {columns.map(({ title, links }, i) => (
        <div key={title} className={open === title ? "is-open" : undefined}>
          <h2>
            <span>{title}</span>
            <button type="button" aria-expanded={open === title} aria-controls={`foot-menu-${i}`} onClick={() => setOpen(open === title ? null : title)}>{title}</button>
          </h2>
          <ul id={`foot-menu-${i}`}>{links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
        </div>
      ))}
    </nav>
  );
}
