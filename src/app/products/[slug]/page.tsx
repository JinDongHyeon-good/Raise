import { BankAccount } from "@/components/bank-account";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Share } from "@/components/share";
import details from "@/content/details.json";
import { ContactBand } from "@/components/site-footer";
import { SectionBg } from "@/components/section-bg";
import { Crumbs, FaqList, Photo, ProductList, Sections } from "@/components/ui";
import { getProduct, products } from "@/content/products";
import { pageMeta, productLd } from "@/lib/seo";
import { BUSINESS, smsUrl, storeUrl, won } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const p = getProduct((await params).slug);
  return p ? pageMeta({ title: p.title, description: p.description, path: `/products/${p.slug}` }) : {};
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const detail = (details as Record<string, { src: string; w: number; h: number; alt: string }[]>)[p.slug];
  return (
    <>
      <JsonLd data={productLd(p)} />
      <div className="wrap">
        <Crumbs items={[{ label: "풍선 상품", href: "/products" }, { label: p.name, href: `/products/${p.slug}` }]} />
        <div className="intro product-intro">
          <div>
            <Photo src={p.image} alt={p.imageAlt} staged={p.staged} ratio="1 / 1" eager />
            {p.gallery && <div className="thumbs">{p.gallery.map((g) => <Image key={g.src} src={`/img/${g.src}`} alt={g.alt} width={480} height={480} sizes="200px" />)}</div>}
          </div>
          <div>
            <h1>{p.name}</h1>
            <p className="lead">{p.lead}</p>
            <p className="price" style={{ fontSize: 28, marginTop: 20 }}>{won(p.price)}{p.listPrice > p.price && <s aria-label={`정상가 ${won(p.listPrice)}`}>{won(p.listPrice)}</s>}</p>
            <p className="small">옵션과 할인에 따라 금액이 달라질 수 있습니다.</p>
            <dl className="spec">
              <dt>크기</dt><dd>{p.size}</dd>
              <dt>받는 방법</dt><dd>{p.delivery}</dd>
              <dt>문자 문의</dt><dd><a href={smsUrl()}>{BUSINESS.phone}</a></dd>
            </dl>
            <div className="btn-row">
              <a className="btn btn-rose" href={storeUrl(`product_${p.slug}`, p.no)} target="_blank" rel="noopener">스마트스토어에서 주문</a>
              <a className="btn btn-line" href={smsUrl(`[${p.name}] 문의드려요. `)}>문자로 물어보기</a>
            </div>
            <Share title={`멜로벌룬 ${p.name}`} path={`/products/${p.slug}`} label="이 풍선 공유하기" />
            <BankAccount />
          </div>
        </div>
      </div>
      <section className="section scene"><SectionBg name="occasion" /><div className="wrap points">{p.points.map((x) => <div key={x.t}><h3>{x.t}</h3><p>{x.d}</p></div>)}</div></section>
      {detail && (
        <section className="section">
          <div className="wrap narrow">
            <h2>{p.name} 상세 정보</h2>
            {/* 스토어 상세페이지 이미지: store-assets 폴더에 넣고 pnpm store-images 로 만든다 */}
            <div className="detail">{detail.map((d) => <Image key={d.src} unoptimized src={d.src} alt={d.alt} width={d.w} height={d.h} />)}</div>
          </div>
        </section>
      )}
      <section className="section">
        <div className="wrap narrow prose">
          <Sections items={p.sections} />
          <section><h2>{p.name} 자주 묻는 질문</h2><FaqList faqs={p.faqs} /></section>
        </div>
      </section>
      <section className="section scene"><SectionBg name="product" />
        <div className="wrap">
          <div className="head"><h2>다른 풍선도 비교해 보세요</h2><Link className="more" href="/products">상품 전체 ›</Link></div>
          <ProductList few slugs={products.filter((x) => x.slug !== p.slug).map((x) => x.slug)} />
        </div>
      </section>
      <ContactBand from={`product_${p.slug}_bottom`} />
    </>
  );
}
