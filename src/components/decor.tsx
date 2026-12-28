import Image from "next/image";

/** 스크롤할 때 떠오르는 장식 풍선. 실제 상품 사진을 참조해 만든 public/img/d-* (scripts/hero-assets.py). 화면 읽기 프로그램과 클릭에서 제외된다. */
export type Ball = "pearl" | "clear" | "gold" | "confetti" | "heart";
export type DecorItem = { b: Ball; w: number; style: React.CSSProperties; drift?: number };

export function Decor({ items }: { items: DecorItem[] }) {
  return (
    <div className="decor" aria-hidden="true">
      {items.map((d, i) => (
        <span key={i} className="wide-only" style={{ ...d.style, "--w": `${d.w}px`, "--drift": `${d.drift ?? 80}px`, "--delay": `${i * -1.7}s` } as React.CSSProperties}>
          <Image src={`/img/d-${d.b}`} alt="" width={480} height={720} sizes={`${d.w}px`} />
        </span>
      ))}
    </div>
  );
}
