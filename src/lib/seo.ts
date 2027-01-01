import type { Metadata } from "next";
import type { Faq, Product } from "@/content/types";
import { BUSINESS, LINKS, SITE_DESCRIPTION, SITE_NAME, SITE_NAME_EN, absoluteUrl, plainStoreUrl } from "./site";

/** 경로 → 공유 이미지 파일명. scripts/og-data.mts 와 같은 규칙이다. */
export const ogKey = (path: string) => (path === "/" ? "home" : path.slice(1).replaceAll("/", "-"));

export function pageMeta(o: { title: string; description: string; path: string; type?: "website" | "article"; published?: string }): Metadata {
  const title = o.title.includes(SITE_NAME) ? o.title : `${o.title} | ${SITE_NAME}`;
  const image = { url: `/og/${ogKey(o.path)}.jpg?v=8`, width: 1200, height: 630, alt: title };
  return {
    title: { absolute: title },
    description: o.description,
    alternates: { canonical: o.path, types: { "application/rss+xml": "/rss.xml" } },
    openGraph: {
      title,
      description: o.description,
      url: o.path,
      siteName: SITE_NAME,
      locale: "ko_KR",
      type: o.type ?? "website",
      images: [image],
      ...(o.type === "article" && o.published ? { publishedTime: o.published } : {}),
    },
    twitter: { card: "summary_large_image", title, description: o.description, images: [image.url] },
  };
}

const businessId = () => absoluteUrl("/#business");
/** 다른 페이지에서 가게를 가리킬 때. 그 페이지만 읽어도 누구인지 알 수 있게 이름과 주소를 함께 적는다 */
const ref = () => ({ "@type": "Store", "@id": businessId(), name: SITE_NAME, url: absoluteUrl("/") });

export const businessLd = () => ({
  "@context": "https://schema.org",
  "@type": "Store",
  "@id": businessId(),
  name: SITE_NAME,
  legalName: BUSINESS.legalName,
  alternateName: [SITE_NAME_EN, "멜로 벌룬", "Melo Balloon"],
  description: SITE_DESCRIPTION,
  knowsAbout: ["레터링풍선", "헬륨풍선", "칠순풍선", "환갑풍선", "젠더리빌 풍선", "로또풍선", "돌잔치풍선", "웨딩풍선"],
  url: absoluteUrl("/"),
  logo: absoluteUrl("/icon-512.png"),
  image: [absoluteUrl("/img/real-soyul-1536.webp"), absoluteUrl("/og/home.jpg")],
  telephone: BUSINESS.phoneIntl,
  email: BUSINESS.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "봉우재로41길 12 (명가) 303호",
    addressLocality: "중랑구",
    addressRegion: "서울특별시",
    postalCode: BUSINESS.postalCode,
    addressCountry: "KR",
  },
  geo: { "@type": "GeoCoordinates", latitude: BUSINESS.geo.lat, longitude: BUSINESS.geo.lng },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "10:00",
    closes: "19:00",
  },
  priceRange: "8,000원~68,000원",
  currenciesAccepted: "KRW",
  hasMap: LINKS.map,
  contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: BUSINESS.phoneIntl, availableLanguage: "ko" },
  areaServed: { "@type": "Country", name: "대한민국" },
  sameAs: [plainStoreUrl(), LINKS.instagram, LINKS.daangn, LINKS.kakao],
});

export const websiteLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": absoluteUrl("/#website"),
  name: SITE_NAME,
  alternateName: SITE_NAME_EN,
  url: absoluteUrl("/"),
  inLanguage: "ko-KR",
  publisher: ref(),
});

export const breadcrumbLd = (items: { label: string; href: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.label, item: absoluteUrl(x.href) })),
});

export const faqLd = (faqs: Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const productLd = (p: Product, shots?: string[]) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: `${SITE_NAME} ${p.name}`,
  description: p.description,
  image: shots ?? [p.image, ...(p.gallery ?? []).map((g) => g.src)].map((s) => absoluteUrl(`/img/${s}-1536.webp`)),
  sku: p.no,
  size: p.size,
  brand: { "@type": "Brand", name: SITE_NAME },
  url: absoluteUrl(`/products/${p.slug}`),
  offers: {
    "@type": "Offer",
    price: p.price,
    priceCurrency: "KRW",
    availability: "https://schema.org/InStock",
    itemCondition: "https://schema.org/NewCondition",
    url: plainStoreUrl(p.no),
    seller: ref(),
  },
});

/** 상품 목록 */
export const productListLd = (name: string, items: { slug: string; name: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  itemListElement: items.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: absoluteUrl(`/products/${p.slug}`) })),
});

export const articleLd = (a: { title: string; description: string; path: string; image: string; published: string; updated?: string }) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: a.title,
  description: a.description,
  image: [absoluteUrl(`/img/${a.image}-1536.webp`)],
  datePublished: a.published,
  dateModified: a.updated ?? a.published,
  inLanguage: "ko-KR",
  mainEntityOfPage: absoluteUrl(a.path),
  author: ref(),
  publisher: { ...ref(), logo: { "@type": "ImageObject", url: absoluteUrl("/icon-512.png") } },
});
