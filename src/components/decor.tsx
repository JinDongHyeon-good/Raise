import Image from "next/image";

/** 섹션 배경 사진 (public/img/s-*). 화면에 가까워질 때 불러온다 */
export function SectionBg({ src }: { src: string }) {
  return <div className="section-bg" aria-hidden="true"><Image src={`/img/${src}`} alt="" width={1536} height={1024} sizes="100vw" /></div>;
}

/** 장식용 풍선. 화면 읽기 프로그램과 클릭에서 모두 제외된다. */
const SIZE = { "heart-pink": 484, "heart-lilac": 484, "heart-rose": 484, "round-pink": 512, "round-blue": 512, bubble: 530 } as const;
export type DecorItem = { b: keyof typeof SIZE; w: number; style: React.CSSProperties; delay?: number; drift?: number; wide?: boolean };

export function Decor({ items }: { items: DecorItem[] }) {
  return (
    <div className="decor" aria-hidden="true">
      {items.map((d, i) => (
        <span key={i} className={d.wide ? "wide-only" : undefined} style={{ ...d.style, "--w": `${d.w}px`, "--drift": `${d.drift ?? 80}px`, "--delay": `${d.delay ?? i * -1.7}s` } as React.CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/decor/${d.b}.webp`} alt="" width={300} height={SIZE[d.b]} loading="lazy" decoding="async" />
        </span>
      ))}
    </div>
  );
}

/** 종이 꽃가루. 위치와 속도를 고정해 서버와 브라우저 결과가 같다. */
const BITS = [[4, 11, 0], [11, 14, -6], [19, 12, -3], [27, 15, -9], [34, 12.5, -11], [42, 14, -2], [50, 11.5, -7], [58, 15, -12], [66, 12, -4], [73, 14.5, -8], [81, 11, -1], [88, 13.5, -10], [95, 12, -5]];
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {BITS.map(([x, t, d], i) => <i key={x} style={{ left: `${x}%`, animationDuration: `${t}s`, animationDelay: `${d}s`, "--turn": i % 2 ? "320deg" : "-280deg" } as React.CSSProperties} />)}
    </div>
  );
}
