"use client";

const WIDTHS = [240, 480, 720, 960, 1536];

/** "/img/dol" + 960 → "/img/dol-960.webp?v=13". 사진을 바꾸면 v 를 올려야 방문자 캐시가 갱신된다 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  // 슈퍼베이스에 올린 스토어 사진은 480·960·원본 세 크기다 (scripts/sync-store.py)
  if (src.startsWith("https://")) return width <= 480 ? src.replace(/\.webp$/, "-480.webp") : width <= 960 ? src.replace(/\.webp$/, "-960.webp") : src;
  return `${src}-${WIDTHS.find((w) => w >= width) ?? 1536}.webp?v=13`;
}
