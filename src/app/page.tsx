import Link from "next/link";
import { Decor } from "@/components/decor";
import { EventInquiry } from "@/components/event-inquiry";
import { FaqSearch } from "@/components/faq-search";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { OrderWays } from "@/components/order-ways";
import { ReviewSlider } from "@/components/review-slider";
import { ContactBand } from "@/components/site-footer";
import { PhraseMarquee, ProductList } from "@/components/ui";
import { WorkSlider } from "@/components/work-slider";
import { faqGroups } from "@/content/faq";
import { allPriceFaq, getPriceRows } from "@/lib/prices";
import { businessLd, pageMeta, websiteLd } from "@/lib/seo";
import { BUSINESS, SITE_DESCRIPTION } from "@/lib/site";

export const metadata = pageMeta({ title: "멜로벌룬 | 레터링풍선·이벤트풍선 제작, 칠순·젠더리빌·로또", description: SITE_DESCRIPTION, path: "/" });

const PICKS = [
  ["엄마의 두 번째 / 스무 살", "○○이의 / 첫 번째 생일", "나랑 / 결혼해 줄래?", "졸업 축하해 / 고생 많았어", "아빠 / 환갑 축하드려요", "로또 60회차 / 1등 당첨", "축 칠순 / ○○○ 님", "할머니 / 백 살까지 놀아요"],
  ["Happy Wedding Day / ○ & ○", "그동안 고생 / 많으셨습니다", "우리 ○○이 / 백일이에요", "개업을 / 축하합니다", "Will you / marry me?", "합격 / 축하해", "아들일까 / 딸일까?", "마음껏 쓰세요 / 영수증 필요 없음"],
  ["칠순 청춘 / ○○○ 여사", "태어나 줘서 / 고마워", "우리 인생의 로또 / 엄마", "안녕, 공주님 / 기다렸어", "출근 끝 / 여행 시작", "평생 / 네 편 할게", "우리 집 / 막내 생일", "할머니 되신 걸 / 축하드려요"],
];

export default async function HomePage() {
  const price = allPriceFaq(await getPriceRows());
  return (
    <>
      <JsonLd data={businessLd()} />
      <JsonLd data={websiteLd()} />
      <Hero />

      <section className="section">
        <Decor items={[{ b: "bunny-haru", side: "r", w: 146, x: "4px", y: "-70px" }]} />
        <div className="wrap">
          <div className="head"><div><h2>마음에 드는 풍선을 골라 보세요</h2><p>누르면 스마트스토어에서 바로 주문할 수 있어요. 계좌이체도 돼요.</p></div></div>
          <ProductList even />
        </div>
      </section>

      <section className="section bg-cream">
        <Decor items={[{ b: "confetti", side: "l", w: 130, y: "8%" }]} />
        <div className="wrap">
          <WorkSlider />
        </div>
      </section>

      <section className="section">
        <Decor items={[{ b: "heart", side: "r", w: 120, y: "-90px", drift: 40 }]} />
        <div className="wrap">
          <ReviewSlider />
        </div>
      </section>

      <section className="section bg-blush">
        <Decor items={[{ b: "bunny-pearl", side: "l", w: 108, x: "14px", y: "-100px", drift: 40 }]} />
        <div className="wrap">
          <div className="head"><div><h2>뭐라고 적을지 막막하다면</h2><p>마음에 드는 한 줄을 누르면 복사돼요. 주문할 때 그대로 붙여 넣으세요.</p></div><Link className="more" href="/phrases">문구 전체 보기 ›</Link></div>
        </div>
        <PhraseMarquee rows={PICKS} />
      </section>

      <section className="section event-section">
        <div className="wrap"><EventInquiry /></div>
      </section>

      <section className="section">
        <Decor items={[{ b: "clear", side: "r", w: 130, y: "-40px" }, { b: "heart", side: "l", w: 120, y: "46%" }]} />
        <div className="wrap">
          <div className="head"><div><h2>주문은 두 가지, 둘 다 쉬워요</h2><p>고민되면 문자로, 이미 골랐다면 스토어로 오세요.</p></div><Link className="more" href="/order">주문·배송 안내 ›</Link></div>
          <OrderWays />
          <p className="small" style={{ marginTop: 24, textAlign: "center" }}>다발풍선 세트는 픽업과 퀵만 돼요. <br />픽업 장소: {BUSINESS.address.replace(/ (?=\S+$)/, "\u00a0")} <br />{BUSINESS.visit}</p>
        </div>
      </section>

      <section className="section bg-cream">
        <Decor items={[{ b: "bunny-heart", side: "r", w: 160, x: "8vw", y: "10%" }, { b: "confetti", side: "l", w: 130, x: "8vw", y: "46%" }]} />
        <div className="wrap narrow">
          <div className="head"><h2>다들 이런 걸 궁금해하세요</h2></div>
          <FaqSearch faqs={[price, ...faqGroups.flatMap((g) => g.items)]} />
        </div>
      </section>
      <ContactBand from="home_bottom" />
    </>
  );
}
