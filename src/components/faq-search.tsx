"use client";

import { useState } from "react";
import type { Faq } from "@/content/types";
import { smsUrl } from "@/lib/site";

/** 띄어쓰기와 대소문자를 무시하고 찾는다 */
const plain = (s: string) => s.replace(/\s/g, "").toLowerCase();

/** 자주 묻는 질문 전체와, 적는 대로 걸러 주는 검색창 */
export function FaqSearch({ faqs }: { faqs: Faq[] }) {
  const [text, setText] = useState("");
  const words = text.split(/\s+/).filter(Boolean).map(plain);
  const found = faqs.filter((f) => words.every((w) => plain(f.q + f.a + (f.k ?? "")).includes(w)));

  return (
    <>
      <label className="faq-search">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4 4" /></svg>
        <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="배송, 문구, 보관처럼 적어 보세요" aria-label="자주 묻는 질문 검색" enterKeyHint="search" autoComplete="off" />
      </label>
      <p className="sr-only" role="status">{words.length > 0 && `질문 ${found.length}개를 찾았어요.`}</p>
      <div className="sheet">
        <div className="faq">
          {/* 답에만 있는 말을 찾았을 때는 왜 나왔는지 보이게 펼쳐 둔다 */}
          {found.map((f) => <details key={f.q} open={words.length > 0 && !words.every((w) => plain(f.q).includes(w))}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
        {!found.length && <p className="faq-none">찾는 질문이 아직 없어요. <a href={smsUrl()}>문자로 물어봐 주세요</a></p>}
      </div>
    </>
  );
}
