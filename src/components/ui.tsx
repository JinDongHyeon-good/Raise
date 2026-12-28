import Image from "next/image";
import Link from "next/link";
import type { Faq, Guide, Occasion, Product, Section } from "@/content/types";
import { guides as allGuides } from "@/content/guides";
import { moreProducts, products as allProducts } from "@/content/products";
import { breadcrumbLd, faqLd } from "@/lib/seo";
import { smsUrl, storeUrl, won } from "@/lib/site";
import { JsonLd } from "./json-ld";

export function Crumbs({ items }: { items: { label: string; href: string }[] }) {
  const all = [{ label: "홈", href: "/" }, ...items];
  return (
    <>
      <JsonLd data={breadcrumbLd(all)} />
      <nav className="crumbs" aria-label="현재 위치">
        {all.map((x, i) => (i < all.length - 1 ? <span key={x.href}><Link href={x.href}>{x.label}</Link> ›</span> : <span key={x.href} aria-current="page">{x.label}</span>))}
      </nav>
    </>
  );
}

export function Photo({ src, alt, staged, ratio = "3 / 2", eager, sizes = "(max-width: 800px) 100vw, 600px" }: { src: string; alt: string; staged?: boolean; ratio?: string; eager?: boolean; sizes?: string }) {
  return (
    <figure className="photo">
      <Image src={`/img/${src}`} alt={alt} width={1536} height={1024} sizes={sizes} style={{ aspectRatio: ratio, height: "auto" }} {...(eager ? { loading: "eager" as const, fetchPriority: "high" as const } : {})} />
      {staged && <figcaption className="tag">연출 이미지</figcaption>}
    </figure>
  );
}

export function ProductList({ slugs, few }: { slugs?: string[]; few?: boolean }) {
  const list = slugs ? slugs.map((s) => allProducts.find((p) => p.slug === s)).filter((p): p is Product => !!p) : allProducts;
  return (
    <ul className={few ? "products few" : "products"}>
      {list.map((p) => (
        <li key={p.slug} className="product">
          <Link href={`/products/${p.slug}`}>
            <span className="shot">
              <Image src={`/img/${p.image}`} alt={p.imageAlt} width={960} height={960} sizes="(max-width: 620px) 45vw, (max-width: 1000px) 31vw, 290px" />
              {p.staged && <span className="tag">연출 이미지</span>}
            </span>
            <h3>{p.name}</h3>
            <p className="desc">{p.short}</p>
            <p className="price">{won(p.price)}{p.listPrice > p.price && <s aria-label={`정상가 ${won(p.listPrice)}`}>{won(p.listPrice)}</s>}</p>
          </Link>
        </li>
      ))}
      {!slugs && moreProducts.map((p) => (
        <li key={p.name} className="product">
          <a href={smsUrl(`[${p.name}] 문의드려요. `)}>
            <span className="shot"><Image src={`/img/${p.image}`} alt={p.alt} width={960} height={960} sizes="(max-width: 620px) 45vw, (max-width: 1000px) 31vw, 290px" /></span>
            <h3>{p.name}</h3>
            <p className="desc">{p.short}</p>
            <p className="price ask">문자로 문의</p>
          </a>
        </li>
      ))}
      {!slugs && (
        <li className="product product-more">
          <a href={storeUrl("product_list")} target="_blank" rel="noopener"><h3>스토어에서<br />더 보기</h3><p className="desc">색과 크기별 상품이 모두 있습니다.</p><p className="price ask">스마트스토어 ›</p></a>
        </li>
      )}
    </ul>
  );
}

export function OccasionBalloons({ items }: { items: Occasion[] }) {
  return (
    <ul className="balloons">
      {items.map((o) => (
        <li key={o.slug}>
          <Link href={`/occasions/${o.slug}`}>
            <span className="sway"><span className="ball"><Image src={`/img/${o.image}`} alt="" width={480} height={480} sizes="(max-width: 760px) 160px, 240px" style={{ objectPosition: POS[o.image] }} /></span></span>
            {o.name}
          </Link>
        </li>
      ))}
      <li>
        <Link href="/make">
          <span className="sway"><span className="ball"><Image src="/img/custom" alt="" width={480} height={480} sizes="(max-width: 760px) 160px, 240px" style={{ objectPosition: POS.custom }} /></span></span>
          내 문구로 만들기
        </Link>
      </li>
    </ul>
  );
}
/** 원형으로 자를 때 풍선이 가운데 오는 가로 위치 */
const POS: Record<string, string> = { anniversary: "86% 50%", baby100: "69% 50%", birthday: "62% 50%", bridal: "68% 50%", chilsun: "75% 50%", custom: "48% 50%", dol: "89% 50%", gender: "50% 50%", graduation: "56% 50%", hwangap: "75% 50%", kids: "48% 50%", money: "66% 50%", opening: "77% 50%", pet: "74% 50%", pregnancy: "53% 50%", proposal: "65% 50%", retirement: "50% 50%", wedding: "71% 50%" };

export function GuideCards({ slugs }: { slugs?: string[] }) {
  const list = slugs ? slugs.map((s) => allGuides.find((g) => g.slug === s)).filter((g): g is Guide => !!g) : allGuides;
  return (
    <ul className="cards">
      {list.map((g) => (
        <li key={g.slug}>
          <Link href={`/guide/${g.slug}`}>
            <span className="shot"><Image src={`/img/${g.image}`} alt="" width={960} height={640} sizes="(max-width: 600px) 190px, 290px" /></span>
            <h3>{g.name}</h3>
            <p>{g.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** 옆으로 흐르는 문구 줄. 두 번째 묶음은 끊김 없이 이어 보이기 위한 복사본이다. */
export function PhraseMarquee({ rows }: { rows: string[][] }) {
  return (
    <div className="marquee">
      {rows.map((items, i) => (
        <div key={i} className="marquee-row">
          <PhraseList items={items} />
          <div className="copy" aria-hidden="true"><ul className="phrases">{items.map((t) => <li key={t}><span>{t.replaceAll(" / ", " ")}</span></li>)}</ul></div>
        </div>
      ))}
    </div>
  );
}

export function PhraseList({ items }: { items: string[] }) {
  return (
    <ul className="phrases">
      {items.map((t) => (
        <li key={t}>
          <Link href={`/make?text=${encodeURIComponent(t.replaceAll(" / ", "\n"))}`} prefetch={false} rel="nofollow" title="풍선에 적어 보기">{t.replaceAll(" / ", " ")}</Link>
        </li>
      ))}
    </ul>
  );
}

export function FaqList({ faqs, ld = true }: { faqs: Faq[]; ld?: boolean }) {
  return (
    <>
      {ld && <JsonLd data={faqLd(faqs)} />}
      <div className="faq">
        {faqs.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </>
  );
}

export function Sections({ items }: { items: Section[] }) {
  return items.map((s) => (
    <section key={s.h}>
      <h2>{s.h}</h2>
      {s.p?.map((t) => <p key={t}>{t}</p>)}
      {s.steps && <ol className="steps">{s.steps.map((x) => <li key={x.t}><div><b>{x.t}</b><span>{x.d}</span></div></li>)}</ol>}
      {s.table && (
        <div className={s.table.head.length > 3 ? "table stack" : "table"} tabIndex={0} role="region" aria-label={s.h}>
          <table>
            <thead><tr>{s.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{s.table.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i} data-label={s.table!.head[i]}>{c}</td>))}</tr>)}</tbody>
          </table>
        </div>
      )}
      {s.list && <ul className="list">{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
      {s.tip && <p className="tip">{s.tip}</p>}
      {s.links && <p className="inline-links">{s.links.map((l) => <Link key={l.href} className="text-link" href={l.href}>{l.label}</Link>)}</p>}
    </section>
  ));
}
