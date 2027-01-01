import { JsonLd } from "@/components/json-ld";
import { ContactBand } from "@/components/site-footer";
import { Crumbs, FaqList } from "@/components/ui";
import { faqGroups } from "@/content/faq";
import { allPriceFaq, getPriceRows } from "@/lib/prices";
import { faqLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "자주 묻는 질문 | 레터링풍선 주문, 배송, 보관", description: "멜로벌룬 레터링풍선 주문 방법, 문구 수정, 전국 배송과 픽업, 글자색, 헬륨풍선 유지 시간과 안전에 관한 자주 묻는 질문이에요.", path: "/faq" });

export default async function FaqPage() {
  const groups = [{ label: "가격", items: [allPriceFaq(await getPriceRows())] }, ...faqGroups];
  return (
    <>
      <JsonLd data={faqLd(groups.flatMap((g) => g.items))} />
      <div className="wrap narrow" style={{ paddingBottom: 72 }}>
        <Crumbs items={[{ label: "자주 묻는 질문", href: "/faq" }]} />
        <h1 style={{ margin: "28px 0 40px" }}>자주 묻는 질문</h1>
        {groups.map((g) => <section key={g.label} style={{ marginBottom: 48 }}><h2 style={{ fontSize: 24, marginBottom: 14 }}>{g.label}</h2><FaqList ld={false} faqs={g.items} /></section>)}
      </div>
      <ContactBand from="faq_bottom" />
    </>
  );
}
