import Image from "next/image";
import Link from "next/link";
import { BankAccount } from "@/components/bank-account";
import { Decor } from "@/components/decor";
import { Hero } from "@/components/hero";
import { SmsIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { ReviewSlider } from "@/components/review-slider";
import { SectionBg } from "@/components/section-bg";
import { ContactBand } from "@/components/site-footer";
import { FaqList, OccasionBalloons, PhraseMarquee, ProductList } from "@/components/ui";
import { faqGroups } from "@/content/faq";
import { occasions } from "@/content/occasions";
import { STORIES } from "@/content/reviews";
import { businessLd, pageMeta, websiteLd } from "@/lib/seo";
import { BUSINESS, LINKS, SITE_DESCRIPTION, smsUrl, storeUrl } from "@/lib/site";

export const metadata = pageMeta({ title: "멜로벌룬 | 레터링풍선·이벤트풍선 제작, 칠순·젠더리빌·로또", description: SITE_DESCRIPTION, path: "/" });

const WORKS = [
  { src: "real-chilsun", alt: "축 칠순 문구를 적은 금빛 레터링풍선" },
  { src: "real-lotto", alt: "생년월일을 번호로 적은 화분형 로또풍선" },
  { src: "real-one", alt: "숫자 1 풍선과 흰색, 투명 다발풍선" },
  { src: "real-jinwoo", alt: "돌상 꽃 장식 옆의 숫자 1 풍선과 흰색 레터링풍선" },
  { src: "real-wedding", alt: "Happy Wedding Day 이니셜 레터링풍선" },
  { src: "real-bunch", alt: "흰색과 투명 풍선을 묶은 헬륨 다발풍선" },
  { src: "real-haru", alt: "Haru's 1st Birthday 문구를 적은 흰 마카롱풍선" },
  { src: "real-pastel", alt: "부모님 생신 문구를 적은 파스텔 버블풍선" },
  { src: "real-heart", alt: "We're getting Married 문구를 적은 핑크 젤리하트" },
];
const PICKS = [["엄마의 두 번째 / 스무 살", "○○이의 / 첫 번째 생일", "나랑 / 결혼해 줄래?", "졸업 축하해 / 고생 많았어", "아빠 / 환갑 축하드려요", "로또 60회차 / 1등 당첨", "축 칠순 / ○○○ 님"], ["Happy Wedding Day / ○ & ○", "그동안 고생 / 많으셨습니다", "우리 ○○이 / 백일이에요", "개업을 / 축하합니다", "Will you / marry me?", "합격 / 축하해"]];

const Cut = ({ src }: { src: string }) => <Image src={`/img/${src}`} alt="" width={480} height={720} sizes="110px" />;

export default function HomePage() {
  return (
    <>
      <JsonLd data={businessLd()} />
      <JsonLd data={websiteLd()} />
      <Hero />

      <section className="section scene">
        <SectionBg name="occasion" />
        <div className="wrap">
          <div className="head"><div><h2>어떤 날에 쓰실 풍선인가요?</h2><p>행사를 고르면 어울리는 풍선과 문구, 준비 순서를 함께 보여 드립니다. 사진은 실제 제작한 풍선을 바탕으로 연출했습니다.</p></div></div>
          <OccasionBalloons items={occasions} />
        </div>
      </section>

      <section className="section scene">
        <SectionBg name="product" />
        <Decor items={[
          { b: "gold", w: 150, style: { right: "-28px", top: "-70px" }, drift: 130 },
          { b: "pearl", w: 104, style: { left: "-14px", top: "46%" }, drift: 170 },
        ]} />
        <div className="wrap">
          <div className="head"><div><h2>멜로벌룬 풍선 상품</h2><p>결제는 네이버 스마트스토어나 계좌이체로 하실 수 있습니다.</p></div><Link className="more" href="/products">상품 비교하기 ›</Link></div>
          <ProductList />
        </div>
      </section>

      <section className="section scene">
        <SectionBg name="work" />
        <Decor items={[
          { b: "confetti", w: 140, style: { left: "-30px", top: "8%" }, drift: 150 },
          { b: "heart", w: 112, style: { right: "-18px", top: "58%" }, drift: 120 },
        ]} />
        <div className="wrap">
          <div className="head"><div><h2>직접 만들어 보내 드린 풍선</h2><p>멜로벌룬이 제작한 실제 사진입니다.</p></div><a className="more" href={LINKS.instagram} target="_blank" rel="noopener">인스타그램에서 더 보기 ›</a></div>
          <div className="gallery">
            {WORKS.map((w, i) => (
              <figure key={w.src}><Image src={`/img/${w.src}`} alt={w.alt} width={960} height={960} sizes={i === 0 ? "(max-width: 760px) 92vw, 560px" : "(max-width: 760px) 46vw, 280px"} /></figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section scene">
        <SectionBg name="review" />
        <div className="wrap">
          <ReviewSlider title="받아 본 분들의 이야기" sub="보내 주신 영상과 실제 주문 이야기입니다." items={STORIES} />
        </div>
      </section>

      <section className="section scene">
        <SectionBg name="phrase" />
        <div className="wrap">
          <div className="head"><div><h2>뭐라고 적을지 고민된다면</h2><p>문구를 누르면 풍선에 적힌 모습을 바로 볼 수 있습니다.</p></div><Link className="more" href="/phrases">문구 전체 보기 ›</Link></div>
          </div>
        <PhraseMarquee rows={PICKS} />
      </section>

      <section className="section scene">
        <SectionBg name="order" />
        <Decor items={[
          { b: "clear", w: 110, style: { left: "-10px", top: "30%" }, drift: 160 },
          { b: "pearl", w: 120, style: { right: "-24px", top: "12%" }, drift: 110 },
        ]} />
        <div className="wrap">
          <div className="head"><div><h2>주문 방법</h2><p>상담이 필요하면 문자, 바로 사고 싶으면 스토어가 빠릅니다.</p></div><Link className="more" href="/order">주문·배송 안내 ›</Link></div>
          <div className="ways">
            <article className="way is-sms">
              <header><h3>문자로 문의하기</h3><p>날짜가 가깝거나 문구가 고민될 때</p><a className="btn btn-rose" href={smsUrl()}><SmsIcon size={20} /> 문자 보내기</a></header>
              <ol className="flow">
                <li>
                  <div className="flow-pic chat" aria-hidden="true"><p className="me">토요일 돌잔치에 쓸 풍선이요!</p><p>네, 문구와 색을 알려 주세요.</p></div>
                  <div><b>바로 연락하기</b><span>{BUSINESS.phone}로 문자를 보내 주세요.</span></div>
                </li>
                <li>
                  <div className="flow-pic"><Cut src="b-haru" /><Cut src="b-heart" /></div>
                  <div><b>문구와 색 상담하기</b><span>마음에 드는 풍선을 공유하기로 함께 보내 주시면 더 잘 맞춰 드려요.</span></div>
                </li>
                <li>
                  <div className="flow-pic"><Cut src="b-soyul" /></div>
                  <div><b>픽업이나 퀵으로 받기</b><span>상담이 끝나면 받는 방법을 안내해 드립니다.</span></div>
                </li>
              </ol>
            </article>
            <article className="way is-store">
              <header><h3>스토어에서 구매하기</h3><p>고른 풍선을 바로 결제하고 싶을 때</p><a className="btn btn-ink" href={storeUrl("home_way")} target="_blank" rel="noopener">스토어에서 구매</a></header>
              <ol className="flow">
                <li>
                  <div className="flow-pic"><Cut src="b-chilsun" /><Cut src="b-lotto" /><Cut src="b-gender" /></div>
                  <div><b>상품 고르기</b><span>크기와 가격을 비교하고 마음에 드는 풍선을 고릅니다.</span></div>
                </li>
                <li>
                  <div className="flow-pic memo" aria-hidden="true"><p><i>문구</i>축 칠순 한화석</p><p><i>날짜</i>토요일 오전</p></div>
                  <div><b>문구 적고 결제하기</b><span>주문 화면에 문구와 쓰실 날짜를 적습니다.</span></div>
                </li>
                <li>
                  <div className="flow-pic"><Cut src="b-wedding" /></div>
                  <div><b>택배로 받기</b><span>전국으로 보내 드립니다. 다발풍선 세트는 픽업과 퀵만 됩니다.</span></div>
                </li>
              </ol>
            </article>
          </div>
          <BankAccount />
          <p className="small" style={{ marginTop: 20 }}>픽업 장소: {BUSINESS.address}. {BUSINESS.visit}</p>
        </div>
      </section>

      <section className="section scene">
        <SectionBg name="faq" />
        <div className="wrap narrow">
          <div className="head"><h2>자주 묻는 질문</h2><Link className="more" href="/faq">전체 보기 ›</Link></div>
          <div className="sheet"><FaqList ld={false} faqs={[faqGroups[0].items[0], faqGroups[1].items[0], faqGroups[1].items[1], faqGroups[2].items[0], faqGroups[3].items[0]]} /></div>
        </div>
      </section>
      <ContactBand from="home_bottom" />
    </>
  );
}
