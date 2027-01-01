import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PhraseList } from "@/components/phrase-list";
import { Share } from "@/components/share";
import { ContactBand } from "@/components/site-footer";
import { Crumbs, FaqList, GuideCards, OccasionBalloons, Photo, ProductList, Sections } from "@/components/ui";
import { getOccasion, nextOccasions, occasionKey, occasions } from "@/content/occasions";
import { getPhraseSet } from "@/content/phrases";
import { groupPriceFaq, getPriceRows } from "@/lib/prices";
import { pageMeta, productListLd } from "@/lib/seo";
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
  const key = occasionKey(o);
  const rows = await getPriceRows(o.products);
  return (
    <>
      <JsonLd data={productListLd(`${key} 추천 상품`, rows)} />
      <div className="wrap">
        <Crumbs items={[{ label: "행사별 풍선", href: "/occasions" }, { label: key, href: `/occasions/${o.slug}` }]} />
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
          <Photo src={o.image} alt={o.alt} staged={!o.image.startsWith("real-")} eager />
        </div>
      </div>
      <section className="section">
        <div className="wrap">
          <div className="head"><h2>{key} 추천 상품</h2><Link className="more" href="/products">상품 전체 ›</Link></div>
          <ProductList few slugs={o.products} />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="head"><div><h2>바로 쓰는 {set.name}</h2><p>마음에 드는 문구를 누르면 복사돼요.</p></div><Link className="more" href={`/phrases/${set.slug}`}>{set.name} 더 보기 ›</Link></div>
          <PhraseList items={set.groups.flatMap((g) => g.items.slice(0, 3)).slice(0, 8)} />
        </div>
      </section>
      <section className="section">
        <div className="wrap narrow prose">
          <Sections items={o.sections} />
          <section><h2>{key} 자주 묻는 질문</h2><FaqList faqs={[groupPriceFaq(key, rows), ...o.faqs]} /></section>
        </div>
      </section>
      <section className="section"><div className="wrap"><div className="head"><h2>함께 보면 좋은 가이드</h2></div><GuideCards slugs={o.guides} /></div></section>
      <section className="section"><div className="wrap"><div className="head"><h2>다른 날의 이벤트풍선</h2><Link className="more" href="/occasions">행사 전체 보기 ›</Link></div><OccasionBalloons items={nextOccasions(o.slug)} /></div></section>
      <ContactBand from={`occasion_${o.slug}_bottom`} />
    </>
  );
}
