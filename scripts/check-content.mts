import { products, storeNo } from "../src/content/products.ts";
import { occasions } from "../src/content/occasions.ts";
import { guides } from "../src/content/guides.ts";
import { phraseSets } from "../src/content/phrases.ts";
import { existsSync } from "node:fs";
/** 콘텐츠의 연결(slug·이미지·내부 링크)과 제목·설명 길이를 검사한다: node --experimental-strip-types scripts/check-content.mts */
const P = new Set(products.map((x) => x.slug)), O = new Set(occasions.map((x) => x.slug)), G = new Set(guides.map((x) => x.slug)), H = new Set(phraseSets.map((x) => x.slug));
const paths = new Set(["/", "/products", "/occasions", "/guide", "/phrases", "/order", "/seoul", "/faq", "/contact", "/about", "/privacy", ...[...P].map((s) => `/products/${s}`), ...[...O].map((s) => `/occasions/${s}`), ...[...G].map((s) => `/guide/${s}`), ...[...H].map((s) => `/phrases/${s}`)]);
const bad: string[] = [];
const need = (ok: boolean, m: string) => { if (!ok) bad.push(m); };
const img = (i: string, w: string) => need(existsSync(`public/img/${i}-1536.webp`), `${w}: image ${i}`);
for (const o of occasions) { o.products.forEach((p) => need(p in storeNo, `${o.slug}: product ${p}`)); o.guides.forEach((g) => need(G.has(g), `${o.slug}: guide ${g}`)); need(H.has(o.phrases), `${o.slug}: phrases`); img(o.image, o.slug); }
for (const g of guides) { g.products.forEach((p) => need(P.has(p), `${g.slug}: product ${p}`)); g.related.forEach((r) => need(G.has(r) && r !== g.slug, `${g.slug}: related ${r}`)); img(g.image, g.slug); }
for (const h of phraseSets) need(O.has(h.occasion), `${h.slug}: occasion`);
for (const p of products) { img(p.image, p.slug); p.gallery?.forEach((x) => img(x.src, p.slug)); }
const titles = new Map<string, string>();
for (const x of [...products, ...occasions, ...guides, ...phraseSets]) {
  need(!titles.has(x.title), `duplicate title ${x.title}`); titles.set(x.title, x.slug);
  need(x.title.length <= 48, `${x.slug}: title ${x.title.length}`);
  need(x.description.length >= 50 && x.description.length <= 120, `${x.slug}: description ${x.description.length}`);
  for (const s of ("sections" in x ? x.sections : [])) for (const l of s.links ?? []) need(paths.has(l.href.split("?")[0]), `${x.slug}: link ${l.href}`);
}
console.log(bad.length ? bad.join("\n") : `ok: ${paths.size} pages, ${phraseSets.flatMap((h) => h.groups.flatMap((g) => g.items)).length} phrases`);
process.exit(bad.length ? 1 : 0);
