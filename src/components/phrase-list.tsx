"use client";

import { copyText } from "@/lib/toast";

/** 누르면 복사되는 문구 목록 */
export function PhraseList({ items }: { items: string[] }) {
  return (
    <ul className="phrases">
      {items.map((t) => {
        const text = t.replaceAll(" / ", " ");
        return <li key={t}><button type="button" title="문구 복사" onClick={() => copyText(text, "문구를 복사했어요")}>{text}</button></li>;
      })}
    </ul>
  );
}
