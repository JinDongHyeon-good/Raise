import Link from "next/link";
import { PhraseList } from "@/components/phrase-list";
import { ContactBand } from "@/components/site-footer";
import { Crumbs } from "@/components/ui";
import { phraseSets } from "@/content/phrases";
import { pageMeta } from "@/lib/seo";

const count = phraseSets.flatMap((s) => s.groups.flatMap((g) => g.items)).length;
export const metadata = pageMeta({ title: `풍선 문구 모음 ${count}개 | 생일, 환갑, 칠순, 백일, 돌잔치`, description: `풍선에 적기 좋은 짧은 문구 ${count}개를 생일, 백일, 돌잔치, 환갑, 칠순, 웨딩, 프로포즈, 퇴직별로 모았어요. 누르면 바로 복사돼요.`, path: "/phrases" });

export default function PhrasesPage() {
  return (
    <>
      <div className="wrap" style={{ paddingBottom: 72 }}>
        <Crumbs items={[{ label: "문구 모음", href: "/phrases" }]} />
        <div style={{ padding: "28px 0 48px" }}>
          <h1>마음을 대신 전할 풍선 문구</h1>
          <p className="lead">풍선에 잘 들어가는 길이로만 {count}개를 골랐어요. 마음에 드는 문구를 누르면 바로 복사돼요.</p>
        </div>
        {phraseSets.map((s) => (
          <section key={s.slug} className="phrase-group">
            <div className="head" style={{ marginBottom: 0 }}><h2>{s.name}</h2><Link className="more" href={`/phrases/${s.slug}`}>{s.name} 전체 ›</Link></div>
            <PhraseList items={s.groups.flatMap((g) => g.items.slice(0, 2)).slice(0, 7)} />
          </section>
        ))}
      </div>
      <ContactBand from="phrases_bottom" />
    </>
  );
}
