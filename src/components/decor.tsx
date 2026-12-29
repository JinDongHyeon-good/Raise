import Image from "@/components/img";

/** 스크롤할 때 떠오르는 장식 풍선. 실제 상품 사진을 참조해 만든 public/img/d-* (scripts/hero-assets.py). 화면 읽기 프로그램과 클릭에서 제외된다. */
export type Ball = "pearl" | "clear" | "gold" | "confetti" | "heart";
/** 풍선을 잡고 날아가는 흰 토끼 public/img/t-* (scripts/bunny-assets.py). 한 페이지에 두세 번만 쓴다 */
export type Bunny = "bunny-haru" | "bunny-pearl" | "bunny-heart";
export type DecorItem = { b: Ball | Bunny; side: "l" | "r"; w: number; x?: string; y: string; drift?: number };

/** w·x·y 는 양옆 여백이 넉넉한 화면의 크기와 자리. 좁은 화면에서는 첫 풍선만 섹션 경계에 작게 걸친다(globals.css .decor) */
export function Decor({ items }: { items: DecorItem[] }) {
  return (
    <div className="decor" aria-hidden="true">
      {items.map((d, i) => (
        <span key={i} className={d.b.startsWith("bunny") ? `${d.side} fly` : d.side} style={{ "--w": `${d.w}px`, "--x": d.x ?? "-16px", "--y": d.y, "--drift": `${d.drift ?? 80}px`, "--delay": `${i * -1.7}s` } as React.CSSProperties}>
          <Image src={d.b.startsWith("bunny") ? `/img/${d.b.replace("bunny", "t")}` : `/img/d-${d.b}`} alt="" width={480} height={720} sizes={`${d.w}px`} />
        </span>
      ))}
    </div>
  );
}
