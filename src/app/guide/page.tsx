import { ContactBand } from "@/components/site-footer";
import { Crumbs, GuideCards } from "@/components/ui";
import { guides } from "@/content/guides";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "풍선 만들기·보관법 가이드 | 셀프 이벤트 풍선 장식", description: "이벤트 풍선 만들기, 풍선 아치, 호일풍선 부는 법, 헬륨풍선 지속시간과 파는 곳, 버리는 법까지 풍선을 준비할 때 필요한 내용을 모았어요.", path: "/guide" });

export default function GuideIndex() {
  return (
    <>
      <div className="wrap" style={{ paddingBottom: 72 }}>
        <Crumbs items={[{ label: "풍선 가이드", href: "/guide" }]} />
        <div style={{ padding: "28px 0 48px" }}>
          <h1>풍선 만들기와 보관법, 쉽게 알려 드려요</h1>
          <p className="lead">직접 꾸밀 때 막히는 부분과 주문 전에 궁금한 내용을 짧은 답부터 정리했어요.</p>
        </div>
        {(["만들기", "보관·이용", "이벤트"] as const).map((c) => (
          <section key={c} style={{ marginBottom: 56 }}>
            <div className="head"><h2>{c}</h2></div>
            <GuideCards slugs={guides.filter((g) => g.category === c).map((g) => g.slug)} />
          </section>
        ))}
      </div>
      <ContactBand from="guide_bottom" />
    </>
  );
}
