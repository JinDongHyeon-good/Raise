import Image from "next/image";
import Link from "next/link";
import { storeUrl } from "@/lib/site";

/**
 * 실제 제작 사진을 레퍼런스로 만든 풍선 에셋 (scripts/hero-assets.py).
 * pc·m 은 [왼쪽, 위, 너비]. 무대 너비를 100 으로 본 값이고, 뒤에 적은 풍선이 앞에 놓인다. 마지막 셋이 대표 풍선이다.
 */
const BALLOONS: { src: string; w: number; h: number; pc: number[]; m: number[]; alt: string; still?: boolean }[] = [
  { src: "b-pastel", w: 893, h: 1497, pc: [0, 3, 15], m: [51, 0, 20], alt: "부모님 생신 문구를 적은 파스텔 버블풍선" },
  { src: "b-heart", w: 927, h: 1453, pc: [17, 0, 14], m: [0, 1, 17], alt: "We're getting Married 문구를 적은 핑크 젤리하트" },
  { src: "b-wedding", w: 869, h: 1509, pc: [32, 2, 16], m: [17, 0, 20], alt: "Happy Wedding Day 이니셜 레터링풍선" },
  { src: "b-one", w: 597, h: 1493, pc: [50, 0, 11], m: [38, 0, 12], alt: "흰색 숫자 1 풍선" },
  { src: "b-haru", w: 965, h: 1457, pc: [63, 3, 16], m: [73, 0, 24], alt: "Haru's 1st Birthday 문구를 적은 흰 마카롱풍선" },
  { src: "b-soyul", w: 990, h: 1377, pc: [82, 2, 18], m: [3, 100, 21], alt: "1st Birthday 문구를 적은 마카롱풍선과 분홍 다발풍선 세트" },
  { src: "b-bunch", w: 514, h: 1496, pc: [0, 46, 9], m: [86, 98, 11], alt: "흰색과 투명 풍선을 묶은 헬륨 다발풍선" },
  { src: "b-chilsun", w: 855, h: 1456, pc: [8, 26, 29.5], m: [0, 34, 40], alt: "축 칠순 문구를 적은 금빛 레터링풍선" },
  { src: "b-gender", w: 702, h: 1495, pc: [40, 28, 23], m: [36, 68, 28], alt: "Boy or Girl 문구를 적은 검은 젠더리빌 풍선" },
  { src: "b-lotto", w: 911, h: 1489, pc: [68, 31, 28], m: [63, 38, 37], alt: "생년월일을 번호로 적은 화분형 로또풍선", still: true },
];

/** 첫 화면 배경 사진 (scripts/gpt-images.py). v 는 src/lib/image-loader.ts 와 같은 값 */
const bg = (name: string, widths: number[]) => widths.map((w) => `/img/${name}-${w}.webp?v=10 ${w}w`).join(", ");

export function Hero() {
  return (
    <section className="hero">
      <picture className="bg">
        <source media="(max-width: 760px)" srcSet={bg("bg-hall-m", [480, 720, 960])} sizes="100vw" />
        <img src="/img/bg-hall-1536.webp?v=10" srcSet={bg("bg-hall", [960, 1536])} sizes="100vw" alt="" decoding="async" />
      </picture>
      <div className="hero-copy">
        <h1>멜로벌룬 <span>레터링 헬륨풍선</span></h1>
        <div className="hero-btns">
          <a className="btn btn-rose" href={storeUrl("home_hero")} target="_blank" rel="noopener">스토어에서 주문하기</a>
          <Link className="btn btn-line" href="/products">풍선 모두 보기</Link>
        </div>
      </div>
      <ul className="hero-stage">
        {BALLOONS.map((b, i) => (
          <li key={b.src} className={b.still ? "still" : undefined} style={{ "--l": b.pc[0], "--t": b.pc[1], "--w": b.pc[2], "--ml": b.m[0], "--mt": b.m[1], "--mw": b.m[2], "--i": i, "--d": `${-1.3 * i}s`, "--s": `${5.5 + (i % 4)}s` } as React.CSSProperties}>
            <Image src={`/img/${b.src}`} alt={b.alt} width={b.w} height={b.h} sizes={`(max-width: 760px) ${b.m[2]}vw, ${Math.round(b.pc[2] * 0.62)}vw`} loading="eager" fetchPriority={i > 6 ? "high" : "auto"} />
          </li>
        ))}
      </ul>
    </section>
  );
}
