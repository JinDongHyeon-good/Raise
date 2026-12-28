"use client";

import { useEffect, useRef, useState } from "react";

/** 화면에 들어오면 소리 없이 재생하는 짧은 영상 */
export function ReelVideo({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false); // 직접 멈춘 영상은 다시 자동으로 틀지 않는다
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!stopped.current) v.play().catch(() => {});
    }, { threshold: 0.5 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = ref.current!;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };
  return (
    <>
      <video ref={ref} src={`/video/${src}.mp4`} poster={`/video/${src}.webp`} muted loop playsInline preload="none" width={360} height={640} aria-label={title} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="reel-btn" onClick={toggle} aria-label={`${title} 영상 ${playing ? "멈추기" : "재생"}`}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">{playing ? <path d="M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" /> : <path d="M5.5 3v14L17 10z" />}</svg>
      </button>
    </>
  );
}
