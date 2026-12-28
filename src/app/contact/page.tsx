import { BankAccount } from "@/components/bank-account";
import { JsonLd } from "@/components/json-ld";
import { BusinessInfo } from "@/components/site-footer";
import { Crumbs } from "@/components/ui";
import { businessLd, pageMeta } from "@/lib/seo";
import { BUSINESS, LINKS, smsUrl, storeUrl } from "@/lib/site";

export const metadata = pageMeta({ title: "멜로벌룬 문의·사업자 정보 | 문자 010-3849-4814", description: "멜로벌룬 풍선 주문 문의 번호와 상담 시간, 카카오톡, 네이버 톡톡, 매장 위치, 사업자 정보를 안내합니다.", path: "/contact" });

export default function ContactPage() {
  return (
    <>
      <JsonLd data={businessLd()} />
      <div className="wrap narrow" style={{ paddingBottom: 80 }}>
        <Crumbs items={[{ label: "문의", href: "/contact" }]} />
        <div style={{ padding: "28px 0 48px" }}>
          <h1>문자 주시는 게 가장 편해요</h1>
          <p className="lead">아래 번호로 문구, 희망 색, 사용할 날짜를 문자로 보내 주세요. 확인하는 대로 답장드립니다. 상담 시간은 {BUSINESS.hours}입니다.</p>
          <a href={smsUrl()} style={{ display: "inline-block", font: "700 clamp(38px, 8vw, 64px)/1.2 var(--display)", color: "var(--rose)", marginTop: 20 }}>{BUSINESS.phone}</a>
          <div className="btn-row">
            <a className="btn btn-rose" href={smsUrl()}>문자 보내기</a>
            <a className="btn btn-line" href={`tel:${BUSINESS.phone}`}>전화 걸기</a>
          </div>
        </div>
        <div className="prose">
          <section>
            <h2>다른 방법으로 문의하기</h2>
            <div className="btn-row" style={{ marginTop: 16 }}>
              <a className="btn btn-kakao" href={LINKS.kakao} target="_blank" rel="noopener">카카오톡 채널</a>
              <a className="btn btn-line" href={LINKS.talktalk} target="_blank" rel="noopener">네이버 톡톡</a>
              <a className="btn btn-line" href={LINKS.instagram} target="_blank" rel="noopener">인스타그램</a>
              <a className="btn btn-line" href={LINKS.daangn} target="_blank" rel="noopener">당근</a>
              <a className="btn btn-line" href={storeUrl("contact")} target="_blank" rel="noopener">스마트스토어</a>
            </div>
          </section>
          <section>
            <h2>계좌이체</h2>
            <p>문자로 금액을 확인하신 뒤 아래 계좌로 보내 주세요.</p>
            <BankAccount />
          </section>
          <section>
            <h2>픽업 위치</h2>
            <p>{BUSINESS.address}<br />{BUSINESS.visit}</p>
            <p><a className="text-link" href={LINKS.map} target="_blank" rel="noopener">카카오맵에서 보기</a></p>
          </section>
          <section>
            <h2>사업자 정보</h2>
            <BusinessInfo />
          </section>
        </div>
      </div>
    </>
  );
}
