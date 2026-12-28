import { JsonLd } from "@/components/json-ld";
import { ContactBand } from "@/components/site-footer";
import { SectionBg } from "@/components/section-bg";
import { Crumbs, FaqList, Photo, ProductList, Sections } from "@/components/ui";
import { businessLd, pageMeta } from "@/lib/seo";
import { BUSINESS, LINKS, smsUrl } from "@/lib/site";

export const metadata = pageMeta({ title: "서울 헬륨풍선 배달·픽업 | 중랑구 풍선 가게", description: "서울 헬륨풍선 픽업과 퀵 배달 안내입니다. 중랑구 상봉동에서 직접 찾거나 서울·경기 일부 지역으로 퀵을 보낼 수 있습니다. 위치와 시간, 이용 방법을 확인하세요.", path: "/seoul" });

export default function SeoulPage() {
  return (
    <>
      <JsonLd data={businessLd()} />
      <div className="wrap">
        <Crumbs items={[{ label: "서울 픽업·퀵", href: "/seoul" }]} />
        <div className="intro">
          <div>
            <h1>서울 헬륨풍선 픽업과 퀵 배달</h1>
            <p className="lead">중랑구 상봉동에서 만들어 바로 드립니다. 부푼 풍선을 행사 시간에 맞춰 받고 싶을 때 가장 알맞은 방법입니다.</p>
            <dl className="spec">
              <dt>주소</dt><dd>{BUSINESS.address}</dd>
              <dt>시간</dt><dd>{BUSINESS.hours}</dd>
              <dt>문자</dt><dd><a href={smsUrl()}>{BUSINESS.phone}</a></dd>
            </dl>
            <div className="btn-row">
              <a className="btn btn-rose" href={smsUrl("픽업 예약 문의드려요. ")}>문자로 픽업 예약</a>
              <a className="btn btn-line" href={LINKS.map} target="_blank" rel="noopener">지도에서 보기</a>
            </div>
          </div>
          <Photo src="real-bunch" alt="멜로벌룬이 제작한 흰색과 투명 헬륨 다발풍선" ratio="4 / 5" eager />
        </div>
      </div>
      <section className="section scene"><SectionBg name="order" /><div className="wrap"><div className="head"><div><h2>서울에서 많이 찾는 풍선</h2><p>다발풍선 세트는 픽업과 퀵으로만 받을 수 있습니다.</p></div></div><ProductList few slugs={["macaron-set", "macaron-balloon", "lettering-balloon"]} /></div></section>
      <section className="section">
        <div className="wrap narrow prose">
          <Sections items={[
            { h: "픽업 순서", steps: [{ t: "문자로 시간 정하기", d: "사용할 날짜와 문구, 찾을 시간을 알려 주세요." }, { t: "스토어에서 결제하기", d: "안내받은 상품을 결제합니다." }, { t: "약속한 시간에 찾기", d: "매장 구경은 어렵고 픽업하실 때만 방문할 수 있습니다." }] },
            { h: "퀵으로 받을 때", list: ["서울 전 지역과 경기 일부를 대상으로 하며, 주소에 따라 어려울 수 있습니다.", "요금은 거리와 차량 종류에 따라 달라집니다.", "큰 풍선은 오토바이로 옮기기 어려워 차량 퀵이 필요할 수 있습니다.", "행사장에서 받을 사람의 이름과 연락처를 알려 주세요."] },
            { h: "풍선을 차에 싣는 방법", p: ["뒷좌석을 비우고 에어컨으로 차 안을 식힌 뒤 실어 주세요. 다발풍선은 리본을 안전벨트에 느슨하게 묶으면 앞으로 넘어오지 않습니다."], links: [{ label: "풍선 옮기는 방법 더 보기", href: "/guide/travel-with-balloon" }] },
          ]} />
          <section><h2>서울 픽업·퀵 질문</h2><FaqList faqs={[
            { q: "오늘 주문해서 오늘 받을 수 있나요?", a: "그날 제작 일정과 문구에 따라 다릅니다. 먼저 문자로 가능 여부를 확인해 주세요." },
            { q: "주차할 수 있나요?", a: "주택가라 주차 사정이 그때그때 다릅니다. 도착하기 전에 문자 주시면 받기 편한 방법을 안내해 드립니다." },
          ]} /></section>
        </div>
      </section>
      <ContactBand from="seoul_bottom" />
    </>
  );
}
