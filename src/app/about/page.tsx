import { JsonLd } from "@/components/json-ld";
import { BusinessInfo, ContactBand } from "@/components/site-footer";
import { SectionBg } from "@/components/section-bg";
import { Crumbs, Photo, Sections } from "@/components/ui";
import { businessLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "멜로벌룬 소개 | 서울 중랑구 레터링풍선 스토어", description: "멜로벌룬은 서울 중랑구에서 레터링 헬륨풍선을 만드는 작은 스토어입니다. 어떤 풍선을 만들고 어떻게 보내 드리는지 소개합니다.", path: "/about" });

export default function AboutPage() {
  return (
    <>
      <JsonLd data={businessLd()} />
      <div className="wrap">
        <Crumbs items={[{ label: "멜로벌룬 소개", href: "/about" }]} />
        <div className="intro">
          <div>
            <h1>서울 중랑구에서 풍선에 글을 적습니다</h1>
            <p className="lead">멜로벌룬은 헬륨 레터링풍선을 만드는 스토어입니다. 생일, 백일, 돌잔치, 환갑, 칠순, 웨딩처럼 이름을 불러 축하하고 싶은 날에 쓸 풍선을 만듭니다.</p>
          </div>
          <Photo src="real-soyul" alt="멜로벌룬이 제작한 1st Birthday 풍선 세트" ratio="1 / 1" eager />
        </div>
      </div>
      <section className="section scene"><SectionBg name="work" />
        <div className="wrap narrow prose">
          <Sections items={[
            { h: "주문받은 문구로 하나씩", p: ["미리 찍어 둔 문구가 아니라 주문하신 이름과 날짜, 인사말을 풍선에 적습니다. 그래서 문구와 사용할 날짜를 먼저 여쭤봅니다."], links: [{ label: "풍선 상품 보기", href: "/products" }] },
            { h: "이 사이트에서 하는 일", p: ["풍선을 고르고 문구를 정하는 데 필요한 정보를 모아 두었습니다. 주문과 결제는 네이버 스마트스토어나 계좌이체로 이루어집니다.", "'연출 이미지'라고 표시한 사진은 분위기를 보여 드리려고 AI로 만든 이미지이고, 상품 소개에 쓴 나머지 사진은 멜로벌룬이 직접 만든 풍선입니다."] },
          ]} />
          <section><h2>사업자 정보</h2><BusinessInfo /></section>
        </div>
      </section>
      <ContactBand from="about_bottom" />
    </>
  );
}
