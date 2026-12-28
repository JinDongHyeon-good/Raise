import Image from "next/image";
import Link from "next/link";
import { storeUrl } from "@/lib/site";

/**
 * 실제 제작 사진을 레퍼런스로 만든 풍선 에셋 (scripts/hero-assets.py).
 * pc·m 은 [왼쪽, 위, 너비]. 무대 너비를 100 으로 본 값이고, 뒤에 적은 풍선이 앞에 놓인다.
 */
const BALLOONS: { src: string; w: number; h: number; pc: number[]; m: number[]; alt: string; still?: boolean }[] = [
  { src: "b-pastel", w: 893, h: 1497, pc: [1, 2, 21], m: [1, 2, 32], alt: "부모님 생신 문구를 적은 파스텔 버블풍선" },
  { src: "b-heart", w: 927, h: 1453, pc: [23, 0, 18], m: [34, 0, 26], alt: "We're getting Married 문구를 적은 핑크 젤리하트" },
  { src: "b-gender", w: 702, h: 1495, pc: [64.5, 0, 16], m: [60, 1, 22], alt: "Boy or Girl 문구를 적은 검은 젠더리빌 풍선" },
  { src: "b-one", w: 597, h: 1493, pc: [83, 1, 15.5], m: [82, 1, 17], alt: "흰색 숫자 1 풍선" },
  { src: "b-wedding", w: 869, h: 1509, pc: [42, 3, 21], m: [32, 37, 32], alt: "Happy Wedding Day 이니셜 레터링풍선" },
  { src: "b-bunch", w: 514, h: 1496, pc: [0, 37, 13], m: [0, 74, 17], alt: "흰색과 투명 풍선을 묶은 헬륨 다발풍선" },
  { src: "b-haru", w: 965, h: 1457, pc: [13, 36, 22], m: [0, 41, 31], alt: "Haru's 1st Birthday 문구를 적은 흰 마카롱풍선" },
  { src: "b-chilsun", w: 855, h: 1456, pc: [62, 36, 21], m: [66, 41, 32], alt: "축 칠순 문구를 적은 금빛 레터링풍선" },
  { src: "b-soyul", w: 990, h: 1377, pc: [35, 38, 27], m: [18, 74, 40], alt: "1st Birthday 문구를 적은 마카롱풍선과 분홍 다발풍선 세트" },
  { src: "b-lotto", w: 911, h: 1489, pc: [82.5, 45, 17.5], m: [66, 81, 29], alt: "생년월일을 번호로 적은 화분형 로또풍선", still: true },
];

export function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>멜로벌룬 <span>레터링 헬륨풍선</span></h1>
        <div className="hero-btns">
          <a className="btn btn-rose" href={storeUrl("home_hero")} target="_blank" rel="noopener">스토어에서 주문하기</a>
          <Link className="btn btn-line" href="/products">풍선 모두 보기</Link>
        </div>
      </div>
      <ul className="hero-stage">
        {BALLOONS.map((b, i) => (
          <li key={b.src} className={b.still ? "still" : undefined} style={{ "--l": b.pc[0], "--t": b.pc[1], "--w": b.pc[2], "--ml": b.m[0], "--mt": b.m[1], "--mw": b.m[2], "--d": `${-1.3 * i}s`, "--s": `${5.5 + (i % 4)}s` } as React.CSSProperties}>
            <Image src={`/img/${b.src}`} alt={b.alt} width={b.w} height={b.h} sizes={`(max-width: 760px) ${b.m[2]}vw, ${Math.round(b.pc[2] * 0.62)}vw`} loading="eager" fetchPriority={i < 3 ? "high" : "auto"} />
          </li>
        ))}
      </ul>
    </section>
  );
}
