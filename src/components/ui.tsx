import Image from "next/image";
import Link from "next/link";
import type { Faq, Guide, Occasion, Product, Section } from "@/content/types";
import { guides as allGuides } from "@/content/guides";
import { mainBalloons, moreProducts, products as allProducts } from "@/content/products";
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

/** 대표 풍선 세 가지 */
function MainBalloons() {
  return (
    <ul className="mains">
      {mainBalloons.map((m) => {
        const body = (
          <>
            <span className="tile" style={{ "--tone": `var(--${m.tone})` } as React.CSSProperties}><Image src={`/img/${m.cut}`} alt="" width={720} height={1080} sizes="(max-width: 620px) 40vw, 300px" />{m.staged && <span className="tag">연출 이미지</span>}</span>
            <span className="txt"><b>{m.name}</b><span>{m.desc}</span></span>
          </>
        );
        return <li key={m.name}>{m.no ? <a href={storeUrl(`main_${m.cut}`, m.no)} target="_blank" rel="noopener">{body}</a> : <Link href={m.href}>{body}</Link>}</li>;
      })}
    </ul>
  );
}

export function ProductList({ slugs, few }: { slugs?: string[]; few?: boolean }) {
  const list = slugs ? slugs.map((s) => allProducts.find((p) => p.slug === s)).filter((p): p is Product => !!p) : allProducts.filter((p) => !mainBalloons.some((m) => m.no === p.no));
  return (
    <>
    {!slugs && <MainBalloons />}
    <ul className={few ? "products few" : "products"}>
      {list.map((p) => (
        <li key={p.slug} className="product">
          <a href={storeUrl(`card_${p.slug}`, p.no)} target="_blank" rel="noopener">
            <span className="shot">
              <Image src={`/img/${p.image}`} alt={p.imageAlt} width={960} height={960} sizes="(max-width: 620px) 45vw, (max-width: 1000px) 31vw, 290px" />
              {p.staged && <span className="tag">연출 이미지</span>}
            </span>
            <h3>{p.name}</h3>
            <p className="desc">{p.short}</p>
            <p className="price">{won(p.price)}{p.listPrice > p.price && <s aria-label={`정상가 ${won(p.listPrice)}`}>{won(p.listPrice)}</s>}</p>
          </a>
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
          <a href={storeUrl("product_list")} target="_blank" rel="noopener"><h3>스토어에서 더 보기</h3><p className="desc">색과 크기별 상품이 모두 있습니다.</p><p className="price ask">스마트스토어 ›</p></a>
        </li>
      )}
    </ul>
    </>
  );
}

/** 대표 풍선(축 칠순·젠더리빌·로또)이 어울리는 행사를 앞에 둔다 */
const FIRST = ["chilsun-palsun", "gender-reveal", "hwangap"];
const rank = (slug: string) => (FIRST.indexOf(slug) + 1 || FIRST.length + 1);

/** 실제 상품 풍선을 색지 위에 띄운 행사 고르기 */
export function OccasionBalloons({ items }: { items: Occasion[] }) {
  const all = [...items.toSorted((a, b) => rank(a.slug) - rank(b.slug)).map((o) => ({ href: `/occasions/${o.slug}`, name: o.name, cut: o.cut, tone: o.tone }))];
  return (
    <ul className="balloons">
      {all.map((o) => (
        <li key={o.href}>
          <Link href={o.href}>
            <span className="tile" style={{ "--tone": `var(--${o.tone})` } as React.CSSProperties}>
              <span className="sway"><Image src={`/img/${o.cut}`} alt="" width={480} height={720} sizes="(max-width: 620px) 30vw, (max-width: 960px) 23vw, 180px" /></span>
            </span>
            {o.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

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
