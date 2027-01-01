import Image from "@/components/img";
import Link from "next/link";
import type { Faq, Guide, Occasion, Section } from "@/content/types";
import { guides as allGuides } from "@/content/guides";
import { getProduct, mainBalloons, storeNo } from "@/content/products";
import { breadcrumbLd, faqLd } from "@/lib/seo";
import { getPriceRows } from "@/lib/prices";
import { storeUrl, won } from "@/lib/site";
import { getStoreProducts, type StoreProduct } from "@/lib/store";
import { JsonLd } from "./json-ld";
import { PhraseList } from "./phrase-list";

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
      <Image src={src.startsWith("https://") ? src : `/img/${src}`} alt={alt} width={1536} height={1024} sizes={sizes} style={{ aspectRatio: ratio, height: "auto" }} {...(eager ? { loading: "eager" as const, fetchPriority: "high" as const } : {})} />
      {staged && <figcaption className="tag">연출 이미지</figcaption>}
    </figure>
  );
}

const Price = ({ p }: { p: StoreProduct }) => <>{won(p.price)}{p.list_price > p.price && <s aria-label={`정상가 ${won(p.list_price)}`}>{won(p.list_price)}</s>}</>;

const isMain = (p: StoreProduct) => mainBalloons.some((m) => m.no === String(p.id));

/** 대표 풍선 세 가지 */
function MainBalloons({ store }: { store: StoreProduct[] }) {
  return (
    <ul className="mains">
      {mainBalloons.map((m) => {
        const p = store.find((x) => String(x.id) === m.no);
        return (
          <li key={m.name}>
            <a href={storeUrl(`main_${m.cut}`, m.no)} target="_blank" rel="noopener">
              <span className="tile"><Image src={`/img/${m.cut}`} alt="" width={720} height={1080} sizes="(max-width: 620px) 40vw, 300px" /></span>
              <span className="txt"><b>{m.name}</b><span>{m.desc}</span>{p && <span className="price"><Price p={p} /></span>}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** 스토어 상품. 누르면 그 상품의 스마트스토어 상세페이지로 간다. slugs 를 주면 그 상품만, 없으면 전체를 보여 준다. even 이면 대표 풍선을 따로 키우지 않고 대표 상품부터 같은 크기로 늘어놓는다 */
export async function ProductList({ slugs, few, even }: { slugs?: string[]; few?: boolean; even?: boolean }) {
  const store = await getStoreProducts();
  const list = slugs
    ? slugs.map((s) => store.find((p) => String(p.id) === storeNo[s])).filter((p): p is StoreProduct => !!p)
    : even ? [...store].sort((a, b) => Number(isMain(b)) - Number(isMain(a)))
    : store.filter((p) => !mainBalloons.some((m) => m.no === String(p.id) && m.whole));
  return (
    <>
    {!slugs && !even && <MainBalloons store={store} />}
    <ul className={few ? "products few" : even ? "products even" : "products"}>
      {list.map((p) => (
        <li key={p.id} className="product">
          <a href={storeUrl(`card_${p.id}`, String(p.id))} target="_blank" rel="noopener">
            <span className="shot"><Image src={p.images[0].url} alt={p.images[0].alt} width={960} height={960} sizes="(max-width: 620px) 33vw, (max-width: 1000px) 31vw, 290px" /></span>
            <h3>{p.name}</h3>
            <p className="desc">{p.short}</p>
            <p className="price"><Price p={p} /></p>
          </a>
        </li>
      ))}
      {!slugs && (
        <li className="product product-more">
          <a href={storeUrl("product_list")} target="_blank" rel="noopener">
            <i aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></i>
            <span><b>더보기</b><span>스토어 전체 상품</span></span>
          </a>
        </li>
      )}
    </ul>
    {/* 카드는 스토어로 가고, 사이트 안의 상품 설명은 이 줄에서 연다 */}
    {slugs && <p className="inline-links product-links">{slugs.map(getProduct).filter((p) => !!p).map((p) => <Link key={p.slug} className="text-link" href={`/products/${p.slug}`}>{p.name} 자세히 보기</Link>)}</p>}
    </>
  );
}

/** 대표 풍선(축 칠순·젠더리빌·로또)이 어울리는 행사를 앞에 둔다 */
const FIRST = ["chilsun-palsun", "gender-reveal", "hwangap"];
const rank = (slug: string) => (FIRST.indexOf(slug) + 1 || FIRST.length + 1);

/** 실제 상품 풍선을 색지 위에 띄운 행사 고르기 */
export function OccasionBalloons({ items }: { items: Occasion[] }) {
  const all = [...items.toSorted((a, b) => rank(a.slug) - rank(b.slug)).map((o) => ({ href: `/occasions/${o.slug}`, name: o.name, cut: o.cut }))];
  return (
    <ul className="balloons">
      {all.map((o) => (
        <li key={o.href}>
          <Link href={o.href}>
            <span className="tile">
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

/** 상품별 크기, 가격, 받는 방법 */
async function PriceTable({ slugs, label }: { slugs?: string[]; label: string }) {
  const rows = await getPriceRows(slugs);
  return (
    <div className="table stack" tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead><tr>{["상품", "크기", "가격", "받는 방법"].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.slug}>
            <th scope="row"><Link className="text-link" href={`/products/${r.slug}`}>{r.name}</Link></th>
            <td data-label="크기">{r.size}</td><td data-label="가격">{won(r.price)}</td><td data-label="받는 방법">{r.delivery}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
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
      {s.prices && <PriceTable slugs={s.prices === "all" ? undefined : s.prices} label={s.h} />}
      {s.list && <ul className="list">{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
      {s.tip && <p className="tip">{s.tip}</p>}
      {s.links && <p className="inline-links">{s.links.map((l) => <Link key={l.href} className="text-link" href={l.href}>{l.label}</Link>)}</p>}
    </section>
  ));
}
