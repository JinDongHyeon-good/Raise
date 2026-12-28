"use client";

const WIDTHS = [240, 480, 720, 960, 1536];

/** "/img/dol" + 960 → "/img/dol-960.webp?v=10". 사진을 바꾸면 v 를 올려야 방문자 캐시가 갱신된다 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  return `${src}-${WIDTHS.find((w) => w >= width) ?? 1536}.webp?v=10`;
}
