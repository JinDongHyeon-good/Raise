import Link from "next/link";
import { notFound } from "next/navigation";
import { Share } from "@/components/share";
import { ContactBand } from "@/components/site-footer";
import { SectionBg } from "@/components/section-bg";
import { Crumbs, PhraseList, ProductList } from "@/components/ui";
import { getOccasion } from "@/content/occasions";
import { getPhraseSet, phraseSets } from "@/content/phrases";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => phraseSets.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const s = getPhraseSet((await params).slug);
  return s ? pageMeta({ title: s.title, description: s.description, path: `/phrases/${s.slug}` }) : {};
}

export default async function PhrasePage({ params }: Props) {
  const s = getPhraseSet((await params).slug);
  if (!s) notFound();
  const o = getOccasion(s.occasion)!;
  return (
    <>
      <div className="wrap">
        <Crumbs items={[{ label: "문구 모음", href: "/phrases" }, { label: s.name, href: `/phrases/${s.slug}` }]} />
        <div style={{ padding: "28px 0 48px" }}>
          <h1>{s.h1}</h1>
          <p className="lead">{s.lead}</p>
          <Share title={`${s.h1} 모음`} path={`/phrases/${s.slug}`} />
        </div>
        {s.groups.map((g) => <section key={g.label} className="phrase-group"><h2 style={{ fontSize: 24 }}>{g.label}</h2><PhraseList items={g.items} /></section>)}
        <section className="prose" style={{ padding: "56px 0 72px" }}>
          <section><h2>문구를 정할 때 알아두세요</h2><ul className="list">{s.tips.map((t) => <li key={t}>{t}</li>)}<li>60cm 풍선에는 한 줄에 한글 8자 안팎, 3줄까지가 읽기 좋습니다.</li></ul></section>
        </section>
      </div>
      <section className="section scene"><SectionBg name="product" />
        <div className="wrap">
          <div className="head"><h2>이 문구를 적을 풍선</h2><Link className="more" href={`/occasions/${o.slug}`}>{o.name} 풍선 안내 ›</Link></div>
          <ProductList few slugs={o.products} />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="head"><h2>다른 문구 모음</h2></div>
          <p className="inline-links">{phraseSets.filter((x) => x.slug !== s.slug).map((x) => <Link key={x.slug} className="text-link" href={`/phrases/${x.slug}`}>{x.name}</Link>)}</p>
        </div>
      </section>
      <ContactBand from={`phrases_${s.slug}`} />
    </>
  );
}
