import Link from "next/link";
import { notFound } from "next/navigation";
import { Share } from "@/components/share";
import { ContactBand } from "@/components/site-footer";
import { SectionBg } from "@/components/section-bg";
import { Crumbs, FaqList, GuideCards, Photo, PhraseList, ProductList, Sections } from "@/components/ui";
import { getOccasion, occasions } from "@/content/occasions";
import { getPhraseSet } from "@/content/phrases";
import { pageMeta } from "@/lib/seo";
import { BUSINESS, smsUrl, storeUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => occasions.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const o = getOccasion((await params).slug);
  return o ? pageMeta({ title: o.title, description: o.description, path: `/occasions/${o.slug}` }) : {};
}

export default async function OccasionPage({ params }: Props) {
  const o = getOccasion((await params).slug);
  if (!o) notFound();
  const set = getPhraseSet(o.phrases)!;
  return (
    <>
      <div className="wrap">
        <Crumbs items={[{ label: "행사별 풍선", href: "/occasions" }, { label: `${o.name} 풍선`, href: `/occasions/${o.slug}` }]} />
        <div className="intro">
          <div>
            <h1>{o.h1}</h1>
            <p className="lead">{o.lead}</p>
            <div className="btn-row">
              <a className="btn btn-rose" href={storeUrl(`occasion_${o.slug}`)} target="_blank" rel="noopener">스마트스토어에서 주문</a>
              <a className="btn btn-line" href={smsUrl(`[${o.name} 풍선] 문의드려요. `)}>문자 문의 {BUSINESS.phone}</a>
            </div>
            <Share title={o.h1} path={`/occasions/${o.slug}`} />
          </div>
          <Photo src={o.image} alt={o.alt} staged eager />
        </div>
      </div>
      <section className="section scene"><SectionBg name="product" />
        <div className="wrap">
          <div className="head"><h2>{o.name}에 어울리는 풍선</h2><Link className="more" href="/products">상품 비교하기 ›</Link></div>
          <ProductList few slugs={o.products} />
        </div>
      </section>
      <section className="section scene"><SectionBg name="phrase" />
        <div className="wrap">
          <div className="head"><div><h2>바로 쓰는 {set.name}</h2><p>누르면 풍선에 적힌 모습을 볼 수 있습니다.</p></div><Link className="more" href={`/phrases/${set.slug}`}>{set.name} 더 보기 ›</Link></div>
          <PhraseList items={set.groups.flatMap((g) => g.items.slice(0, 3)).slice(0, 8)} />
        </div>
      </section>
      <section className="section">
        <div className="wrap narrow prose">
          <Sections items={o.sections} />
          <section><h2>{o.name} 풍선 자주 묻는 질문</h2><FaqList faqs={o.faqs} /></section>
        </div>
      </section>
      <section className="section scene"><SectionBg name="work" /><div className="wrap"><div className="head"><h2>함께 보면 좋은 가이드</h2></div><GuideCards slugs={o.guides} /></div></section>
      <ContactBand from={`occasion_${o.slug}_bottom`} />
    </>
  );
}
