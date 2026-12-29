import Image from "@/components/img";
import { mainBalloons } from "@/content/products";
import { BUSINESS, smsUrl, storeUrl } from "@/lib/site";
import { SmsIcon } from "./icons";

/** 카피 둘레에 띄우는 장식 풍선. 자리는 globals.css 의 .hero-balls 가 정한다 */
const BALLS = ["gold", "heart", "pearl", "confetti"];

/** 첫 화면: 대표 풍선 세 가지. 카드를 누르면 그 상품의 스마트스토어 상세페이지로 간다. 휴대폰에서는 카드 아래에 문의·주문 버튼을 둔다 */
export function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="hero-balls" aria-hidden="true">
          {BALLS.map((b, i) => <Image key={b} src={`/img/d-${b}`} alt="" width={480} height={720} sizes="150px" loading="eager" style={{ "--i": i } as React.CSSProperties} />)}
        </div>
        <h1><span className="eye">멜로벌룬 레터링 헬륨풍선</span> 누구를 위해 <br />띄워 볼까요?</h1>
      </div>
      <ul className="hero-cards">
        {mainBalloons.map((m, i) => (
          <li key={m.no} style={{ "--i": i, "--tint": m.tint } as React.CSSProperties}>
            <a href={storeUrl(`hero_${m.cut}`, m.no)} target="_blank" rel="noopener">
              <Image src={`/img/${m.cut}`} alt="" width={720} height={1080} sizes="(max-width: 760px) 30vw, 250px" loading="eager" fetchPriority="high" />
              <b>{m.name}</b>
              <span>{m.line}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="hero-dock">
        <a className="btn btn-line" href={smsUrl()} aria-label={`문자 문의 ${BUSINESS.phone}`}><SmsIcon size={18} /> 문자 문의</a>
        <a className="btn btn-rose" href={storeUrl("home_hero")} target="_blank" rel="noopener">스토어에서 주문</a>
      </div>
    </section>
  );
}
