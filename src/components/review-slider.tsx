"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Story } from "@/content/reviews";
import { ReelVideo } from "./reel-video";

export function ReviewSlider({ title, sub, items }: { title: string; sub: string; items: Story[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current!;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { el.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);

  // 카드가 위아래 두 줄이라 한 칸은 카드 두 장. 화면에 온전히 보이는 칸만큼 넘긴다
  const move = (dir: 1 | -1) => {
    const el = ref.current!;
    const step = el.children[2].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left;
    el.scrollBy({ left: dir * step * Math.max(1, Math.floor(el.clientWidth / step)), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <>
      <div className="head">
        <div><h2>{title}</h2><p>{sub}</p></div>
        <div className="slide-nav">
          <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label="이전 이야기"><Arrow d="M12.5 4 6.5 10l6 6" /></button>
          <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label="다음 이야기"><Arrow d="m7.5 4 6 6-6 6" /></button>
        </div>
      </div>
      <ul className="reviews" ref={ref} tabIndex={0} aria-label={title}>
        {items.map((r) => (
          <li key={r.title}>
            <div className="review-media">
              {r.video && <ReelVideo src={r.video} title={r.title} />}
              {r.photo && <Image src={`/img/${r.photo.src}`} alt={r.photo.alt} width={480} height={480} sizes="(max-width: 760px) 40vw, 190px" />}
            </div>
            <div className="review-body">
              <span className="review-from">{r.from}</span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Arrow({ d }: { d: string }) {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
