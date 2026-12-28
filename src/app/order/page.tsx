import { BankAccount } from "@/components/bank-account";
import { ContactBand } from "@/components/site-footer";
import { Crumbs, FaqList, Sections } from "@/components/ui";
import { faqGroups } from "@/content/faq";
import { pageMeta } from "@/lib/seo";
import { BUSINESS, smsUrl, storeUrl } from "@/lib/site";

export const metadata = pageMeta({ title: "풍선 주문 방법·배송 안내 | 전국 택배, 픽업, 퀵", description: "멜로벌룬 레터링풍선 주문 순서와 문구 적는 방법, 전국 택배, 서울 중랑구 픽업, 서울·경기 퀵 이용 방법을 안내합니다.", path: "/order" });

export default function OrderPage() {
  return (
    <>
      <div className="wrap narrow">
        <Crumbs items={[{ label: "주문 안내", href: "/order" }]} />
        <div style={{ padding: "28px 0 48px" }}>
          <h1>풍선 주문 방법</h1>
          <p className="lead">문구와 날짜만 정하면 준비는 끝입니다. 결제는 네이버 스마트스토어나 계좌이체로 하실 수 있습니다.</p>
          <div className="btn-row">
            <a className="btn btn-rose" href={storeUrl("order")} target="_blank" rel="noopener">스마트스토어에서 주문</a>
            <a className="btn btn-line" href={smsUrl()}>문자 문의 {BUSINESS.phone}</a>
          </div>
        </div>
        <div className="prose" style={{ paddingBottom: 72 }}>
          <Sections items={[
            { h: "문자로 문의하기", p: ["받는 날이 가깝거나 문구가 고민될 때 편한 방법입니다."], steps: [{ t: "바로 연락하기", d: `${BUSINESS.phone}로 문자를 보내 주세요.` }, { t: "문구와 색 상담하기", d: "마음에 드는 풍선을 이 사이트의 공유하기로 문자에 함께 보내 주시면 더 잘 맞춰 드려요." }, { t: "픽업이나 퀵으로 받기", d: "상담이 끝나면 받는 방법을 안내해 드립니다." }], links: [{ label: "문구 미리보기", href: "/make" }] },
            { h: "스토어에서 구매하기", steps: [{ t: "상품 고르기", d: "크기와 받는 방법을 확인합니다. 다발풍선 세트는 서울 픽업과 퀵 전용입니다." }, { t: "문구 적고 결제하기", d: "문구와 사용할 날짜, 시간을 빠짐없이 적습니다." }, { t: "제작과 배송", d: "제작을 마치면 고르신 방법으로 보내 드립니다." }] },
            { h: "받는 방법", table: { head: ["방법", "가능 지역", "알아둘 점"], rows: [["택배", "전국", "도착일이 하루쯤 달라질 수 있어 여유 있게 주문"], ["픽업", "서울 중랑구 상봉동", "방문 시간을 문자로 미리 약속"], ["퀵", "서울, 경기 일부", "거리에 따라 요금이 달라짐"]] }, links: [{ label: "서울 픽업·퀵 자세히", href: "/seoul" }] },
            { h: "주문할 때 꼭 적어 주세요", list: ["풍선에 넣을 문구와 줄 나눔 (띄어쓰기, 영문 대소문자까지)", "사용할 날짜와 시간", "받을 사람 연락처", "희망하는 풍선 색"] },
            { h: "교환과 환불", p: ["문구를 넣어 만드는 주문 제작 상품이라 제작을 시작한 뒤에는 변경과 취소가 어려울 수 있습니다. 자세한 내용은 스마트스토어 상품 페이지의 교환·반품 안내를 확인해 주세요. 받았을 때 문제가 있다면 사진을 찍어 바로 연락해 주세요."] },
          ]} />
          <section id="bank"><h2>계좌이체로 주문하기</h2><p>문자로 문구, 사용할 날짜, 받는 방법을 보내 주세요. 안내받은 금액을 아래 계좌로 보내시면 됩니다.</p><BankAccount /></section>
          <section><h2>주문·배송 자주 묻는 질문</h2><FaqList faqs={[...faqGroups[0].items, ...faqGroups[1].items]} /></section>
        </div>
      </div>
      <ContactBand from="order_bottom" />
    </>
  );
}
