import { JsonLd } from "@/components/json-ld";
import { BusinessInfo, ContactBand } from "@/components/site-footer";
import { Crumbs, Photo, Sections } from "@/components/ui";
import { getPriceRows, priceRange } from "@/lib/prices";
import { businessLd, pageMeta } from "@/lib/seo";
import { BUSINESS, won } from "@/lib/site";

export const metadata = pageMeta({ title: "멜로벌룬 소개 | 서울 중랑구 레터링풍선 스토어", description: "멜로벌룬은 서울 중랑구에서 레터링 헬륨풍선을 만드는 작은 스토어예요. 어떤 풍선을 만들고 어떻게 보내 드리는지 소개해요.", path: "/about" });

export default async function AboutPage() {
  const { low, high } = priceRange(await getPriceRows());
  return (
    <>
      <JsonLd data={businessLd()} />
      <div className="wrap">
        <Crumbs items={[{ label: "멜로벌룬 소개", href: "/about" }]} />
        <div className="intro">
          <div>
            <h1>하고 싶은 말을 풍선에 적어 드려요</h1>
            <p className="lead">멜로벌룬은 서울 중랑구에서 헬륨 레터링풍선을 만드는 스토어예요. 생일, 백일, 돌잔치, 환갑, 칠순, 웨딩처럼 이름을 불러 축하하고 싶은 날에 쓸 이벤트풍선을 만들어요.</p>
          </div>
          <Photo src="real-soyul" alt="멜로벌룬이 제작한 1st Birthday 풍선 세트" ratio="1 / 1" eager />
        </div>
      </div>
      <section className="section">
        <div className="wrap narrow prose">
          <Sections items={[
            { h: "멜로벌룬 한눈에 보기", table: { head: ["항목", "내용"], rows: [
              ["하는 일", "이름과 문구를 적는 레터링 헬륨풍선 주문 제작"],
              ["대표 상품", "축 칠순풍선, 젠더리빌 풍선, 로또풍선"],
              ["가격", `${won(low)}부터 ${won(high)}까지`],
              ["받는 방법", "전국 택배, 서울 중랑구 상봉동 픽업, 서울·경기 일부 퀵"],
              ["주문", "네이버 스마트스토어 또는 계좌이체"],
              ["문의", `문자 ${BUSINESS.phone}, ${BUSINESS.hours}`],
            ] }, links: [{ label: "상품별 가격 보기", href: "/products" }, { label: "주문·배송 안내", href: "/order" }] },
            { h: "주문받은 문구로 하나씩", p: ["미리 찍어 둔 문구가 아니라 주문하신 이름과 날짜, 인사말을 풍선에 적어요. 그래서 문구와 사용할 날짜를 먼저 여쭤봐요."], links: [{ label: "풍선 상품 보기", href: "/products" }] },
            { h: "이 사이트에서 하는 일", p: ["풍선을 고르고 문구를 정하는 데 필요한 정보를 모아 두었어요. 주문과 결제는 네이버 스마트스토어나 계좌이체로 이루어져요.", "'연출 이미지'라고 표시한 사진은 분위기를 보여 드리려고 AI로 만든 이미지이고, 상품 소개에 쓴 나머지 사진은 멜로벌룬이 직접 만든 풍선이에요."] },
          ]} />
          <section><h2>사업자 정보</h2><BusinessInfo /></section>
        </div>
      </section>
      <ContactBand from="about_bottom" />
    </>
  );
}
