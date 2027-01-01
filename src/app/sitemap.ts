import type { MetadataRoute } from "next";
import { guides } from "@/content/guides";
import { occasions } from "@/content/occasions";
import { phraseSets } from "@/content/phrases";
import { products } from "@/content/products";
import { ogKey } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

/** 내용을 크게 고친 날에만 바꾼다. 매번 '지금'을 넣으면 검색엔진이 날짜를 믿지 않는다. */
const UPDATED = "2026-12-28";
/** 상품·행사 페이지를 크게 고친 날 */
const SHOP_UPDATED = "2027-01-01";

export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (path: string, priority: number, images: string[] = [], lastModified = UPDATED) => ({
    url: absoluteUrl(path), lastModified, priority, images: [...images.map((i) => absoluteUrl(`/img/${i}-1536.webp`)), absoluteUrl(`/og/${ogKey(path)}.jpg`)],
  });
  return [
    entry("/", 1, ["real-soyul", "real-lotto"]),
    entry("/products", 0.9, [], SHOP_UPDATED),
    ...products.map((p) => entry(`/products/${p.slug}`, 0.9, [p.image, ...(p.gallery ?? []).map((g) => g.src)], SHOP_UPDATED)),
    entry("/occasions", 0.8),
    ...occasions.map((o) => entry(`/occasions/${o.slug}`, 0.9, [o.image], SHOP_UPDATED)),
    entry("/phrases", 0.8),
    ...phraseSets.map((s) => entry(`/phrases/${s.slug}`, 0.8)),
    entry("/guide", 0.7),
    ...guides.map((g) => entry(`/guide/${g.slug}`, 0.8, [g.image], g.updated ?? g.published)),
    ...["/seoul", "/order", "/contact"].map((p) => entry(p, 0.6)),
    ...["/faq", "/about"].map((p) => entry(p, 0.6, [], SHOP_UPDATED)),
    entry("/privacy", 0.1),
  ];
}
