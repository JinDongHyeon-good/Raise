import { ContactBand } from "@/components/site-footer";
import { SectionBg } from "@/components/section-bg";
import { Crumbs, OccasionBalloons } from "@/components/ui";
import { occasions } from "@/content/occasions";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";

export const metadata = pageMeta({ title: "행사별 이벤트풍선 | 칠순, 젠더리빌, 돌풍선, 화동풍선", description: "칠순풍선, 젠더리빌 풍선, 로또풍선, 돌풍선, 화동풍선, 생일풍선, 웨딩풍선, 개업풍선까지 행사마다 어울리는 이벤트풍선과 문구, 준비 순서를 멜로벌룬이 정리했습니다.", path: "/occasions" });

export default function OccasionsPage() {
  return (
    <>
      <div className="scene top"><SectionBg name="occasion" eager /><div className="wrap">
        <Crumbs items={[{ label: "행사별 풍선", href: "/occasions" }]} />
        <div style={{ padding: "28px 0 40px" }}>
          <h1>행사별 이벤트풍선 고르기</h1>
          <p className="lead">같은 풍선도 자리마다 맞는 색과 문구가 다릅니다. 준비하는 행사를 골라 주세요.</p>
        </div>
        <OccasionBalloons items={occasions} />
        <div className="points" style={{ marginTop: 64 }}>
          {occasions.map((o) => <div key={o.slug}><h3><Link href={`/occasions/${o.slug}`}>{o.h1}</Link></h3><p>{o.description}</p></div>)}
        </div>
      </div></div>
      <ContactBand from="occasions_bottom" />
    </>
  );
}
