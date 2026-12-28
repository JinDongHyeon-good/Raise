import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Share } from "@/components/share";
import { ContactBand } from "@/components/site-footer";
import { SectionBg } from "@/components/section-bg";
import { Crumbs, FaqList, GuideCards, Photo, ProductList, Sections } from "@/components/ui";
import { getGuide, guides } from "@/content/guides";
import { articleLd, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const g = getGuide((await params).slug);
  return g ? pageMeta({ title: g.title, description: g.description, path: `/guide/${g.slug}`, type: "article", published: g.published }) : {};
}

export default async function GuidePage({ params }: Props) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  return (
    <>
      <JsonLd data={articleLd({ ...g, title: g.h1, path: `/guide/${g.slug}` })} />
      <article className="wrap narrow">
        <Crumbs items={[{ label: "풍선 가이드", href: "/guide" }, { label: g.name, href: `/guide/${g.slug}` }]} />
        <header style={{ padding: "28px 0 28px" }}>
          <h1 style={{ fontSize: "clamp(31px, 4.6vw, 46px)" }}>{g.h1}</h1>
          <p className="small" style={{ marginTop: 12 }}>멜로벌룬 <time dateTime={g.published}>{g.published.replaceAll("-", ".")}</time></p>
          <p className="answer"><b>먼저 답부터</b>{g.answer}</p>
        </header>
        <Photo src={g.image} alt={g.alt} staged eager sizes="(max-width: 800px) 100vw, 780px" />
        <div className="prose" style={{ padding: "56px 0 72px" }}>
          <Sections items={g.sections} />
          <section><h2>자주 묻는 질문</h2><FaqList faqs={g.faqs} /></section>
          {g.sources && <section><h2>참고한 자료</h2><ul className="list">{g.sources.map((s) => <li key={s.href}><a className="text-link" href={s.href} target="_blank" rel="noopener">{s.label}</a></li>)}</ul></section>}
          <Share title={g.h1} path={`/guide/${g.slug}`} label="이 글 공유하기" />
        </div>
      </article>
      <section className="section scene"><SectionBg name="work" /><div className="wrap"><div className="head"><div><h2>완성품이 필요하다면</h2><p>문구를 적어 만들어 보내 드립니다.</p></div></div><ProductList few slugs={g.products} /></div></section>
      <section className="section"><div className="wrap"><div className="head"><h2>이어서 읽기</h2></div><GuideCards slugs={g.related} /></div></section>
      <ContactBand from={`guide_${g.slug}`} />
    </>
  );
}
