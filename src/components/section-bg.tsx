const V = "?v=8"; // src/lib/image-loader.ts 와 같은 값
const set = (name: string, widths: number[]) => widths.map((w) => `/img/${name}-${w}.webp${V} ${w}w`).join(", ");

export type Scene = "hall" | "occasion" | "product" | "work" | "review" | "phrase" | "order" | "faq" | "contact";

/** 섹션 배경 사진 (scripts/gpt-images.py 의 SCENES). 섹션이 길어도 화면에 머물러 비는 곳이 없다. 휴대폰은 세로 사진을 쓴다. */
export function SectionBg({ name, eager }: { name: Scene; eager?: boolean }) {
  return (
    <picture className="bg">
      <source media="(max-width: 760px)" srcSet={set(`bg-${name}-m`, [480, 720, 960])} sizes="100vw" />
      <img src={`/img/bg-${name}-1536.webp${V}`} srcSet={set(`bg-${name}`, [960, 1536])} sizes="100vw" alt="" loading={eager ? "eager" : "lazy"} decoding="async" />
    </picture>
  );
}

/** 풍선 뒤에 까는 촬영 세트 */
export const toneStyle = (tone: string, w: 480 | 720 = 480) => ({ "--tone": `var(--${tone})`, "--set": `url("/img/t-${tone}-${w}.webp${V}")` }) as React.CSSProperties;
