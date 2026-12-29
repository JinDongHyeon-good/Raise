"use client";

import { useEffect, useRef, useState } from "react";

/** 화면에 들어오면 소리 없이 재생하는 짧은 영상. 표지(-first.webp)는 영상의 첫 장면이라 재생이 시작될 때 그림이 바뀌지 않는다. 표지가 걷히고 첫 장면이 그려지기 전의 빈 순간은 같은 그림을 배경에도 깔아 가린다 */
export function ReelVideo({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false); // 직접 멈춘 영상은 다시 자동으로 틀지 않는다
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // 화면 가장자리에서 재생과 멈춤을 오가지 않게, 반쯤 보이면 틀고 완전히 나가야 멈춘다
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (e.intersectionRatio >= 0.5 && v.paused && !stopped.current) v.play().catch(() => {});
    }, { threshold: [0, 0.5] });
    // 가까이 오면 미리 받아 두어 재생이 끊기지 않게 한다
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.preload = "auto"; near.disconnect(); }
    }, { rootMargin: "500px 0px" });
    io.observe(v);
    near.observe(v);
    return () => { io.disconnect(); near.disconnect(); };
  }, []);

  const toggle = () => {
    const v = ref.current!;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };
  return (
    <>
      <video ref={ref} src={`/video/${src}.mp4`} poster={`/video/${src}-first.webp`} style={{ backgroundImage: `url(/video/${src}-first.webp)` }} muted loop playsInline preload="none" width={360} height={640} aria-label={title} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="reel-btn" onClick={toggle} aria-label={`${title} 영상 ${playing ? "멈추기" : "재생"}`}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">{playing ? <path d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /> : <path d="M5.5 3v14L17 10z" />}</svg>
      </button>
    </>
  );
}
