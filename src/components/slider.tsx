"use client";

import { useEffect, useRef, useState } from "react";

/** 위아래 여러 줄로 놓고 옆으로 넘겨 보는 목록. children 은 li 여야 한다 */
export function Slider({ title, sub, className, children }: { title: string; sub: string; className: string; children: React.ReactNode }) {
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

  // 한 칸은 위아래 한 묶음. 화면에 온전히 보이는 칸만큼 넘긴다
  const move = (dir: 1 | -1) => {
    const el = ref.current!;
    const lefts = [...el.children].map((c) => c.getBoundingClientRect().left);
    const step = (lefts.find((x) => x > lefts[0] + 1) ?? lefts[0] + el.clientWidth) - lefts[0];
    const { paddingLeft, paddingRight } = getComputedStyle(el);
    const seen = el.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
    el.scrollBy({ left: dir * step * Math.max(1, Math.round(seen / step)), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <>
      <div className="head">
        <div><h2>{title}</h2><p>{sub}</p></div>
        <div className="slide-nav">
          <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label={`${title} 이전`}><Arrow d="M12.5 4 6.5 10l6 6" /></button>
          <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label={`${title} 다음`}><Arrow d="m7.5 4 6 6-6 6" /></button>
        </div>
      </div>
      <ul className={`slides ${className}`} ref={ref} tabIndex={0} aria-label={title}>{children}</ul>
    </>
  );
}

function Arrow({ d }: { d: string }) {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
