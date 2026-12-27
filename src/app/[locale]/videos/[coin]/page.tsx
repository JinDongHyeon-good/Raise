import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RaisePageShell } from "@/components/raise/raise-chrome";
import { VideoSection } from "@/components/raise/video-section";
import { JsonLd } from "@/components/seo/json-ld";
import { localizedPath, type RoutedLocale } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/brand";
import { type CoinVideoPage, getCoinVideoPage, getCoinVideoPages, isCoinVideoSlug } from "@/lib/coin-videos";
import { type CoinVideoResult, loadCoinVideos, summarizeCoinVideos } from "@/lib/coin-videos-server";
import { buildPageMetadata } from "@/lib/seo";
import { toRoutedLocale } from "@/lib/seo-i18n";
import { Link } from "@/navigation";

type Params = Promise<{ locale: string; coin: string }>;

/** 요청마다 그린다 — Amplify 는 ISR 캐시를 갱신하지 않아 빌드 시점 목록이 계속 나간다. 영상은 DB 캐시에서 읽는다 */
export const dynamic = "force-dynamic";

/** 구조화 데이터에 싣는 영상 수 (서버 HTML 에 보이는 개수 이하) */
const JSON_LD_VIDEOS = 20;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale: rawLocale, coin } = await params;
  if (!isCoinVideoSlug(coin)) return {};
  const locale = toRoutedLocale(rawLocale);
  const page = getCoinVideoPage(coin, locale);
  return buildPageMetadata({
    locale,
    title: page.metaTitle,
    description: page.description,
    keywords: page.keywords,
    path: `/videos/${coin}`,
  });
}

function jsonLd(page: CoinVideoPage, result: CoinVideoResult | null, locale: RoutedLocale, labels: { home: string; hub: string; title: string }) {
  const site = getSiteUrl();
  const url = `${site}${localizedPath(`/videos/${page.slug}`, locale)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      url,
      name: labels.title,
      description: page.description,
      inLanguage: locale,
      ...(result?.videos.length
        ? {
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: Math.min(JSON_LD_VIDEOS, result.videos.length),
              itemListElement: result.videos.slice(0, JSON_LD_VIDEOS).map((v, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "VideoObject",
                  name: v.title,
                  thumbnailUrl: v.thumbnail,
                  uploadDate: v.publishedAt,
                  ...(v.duration ? { duration: v.duration } : {}),
                  url: `https://www.youtube.com/watch?v=${v.id}`,
                  embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
                  author: { "@type": "Person", name: v.channelTitle, url: `https://www.youtube.com/channel/${v.channelId}` },
                },
              })),
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      inLanguage: locale,
      mainEntity: page.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: labels.home, item: `${site}${localizedPath("/", locale)}` },
        { "@type": "ListItem", position: 2, name: labels.hub, item: `${site}${localizedPath("/videos", locale)}` },
        { "@type": "ListItem", position: 3, name: page.name, item: url },
      ],
    },
  ];
}

const H2 = "text-[15px] font-semibold text-white sm:text-base";

export default async function CoinVideosPage({ params }: { params: Params }) {
  const { locale: rawLocale, coin } = await params;
  if (!isCoinVideoSlug(coin)) notFound();
  setRequestLocale(rawLocale);
  const locale = toRoutedLocale(rawLocale);
  const page = getCoinVideoPage(coin, locale);
  const [t, result] = await Promise.all([getTranslations({ locale, namespace: "video.hub" }), loadCoinVideos(coin, locale)]);
  const summary = result ? summarizeCoinVideos(result) : null;
  const title = t("coinTitle", { name: page.name });
  const updated = result
    ? new Intl.DateTimeFormat(locale === "en" ? "en-US" : "ko-KR", { dateStyle: "long", timeZone: "Asia/Seoul" }).format(result.fetchedAt)
    : null;

  return (
    <RaisePageShell plain>
      <JsonLd data={jsonLd(page, result, locale, { home: t("home"), hub: t("nav"), title })} />
      <main className="rz-container space-y-10 py-6 sm:py-9">
        <div className="space-y-5">
          <header className="space-y-2.5">
            <nav aria-label="breadcrumb" className="text-[11px] text-[var(--rz-muted)]">
              <Link href="/" className="hover:text-white">
                {t("home")}
              </Link>
              <span className="mx-1.5" aria-hidden>
                ›
              </span>
              <Link href="/videos" className="hover:text-white">
                {t("nav")}
              </Link>
              <span className="mx-1.5" aria-hidden>
                ›
              </span>
              <span className="text-white/80">{page.name}</span>
            </nav>
            <h1 className="font-[family-name:var(--font-brand-display)] text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--rz-muted)]">{page.lead}</p>
            {result && summary ? (
              <p className="text-xs text-[var(--rz-muted)]">
                <time dateTime={new Date(result.fetchedAt).toISOString()}>{t("updated", { date: updated ?? "" })}</time>
                {summary.weekCount > 0 ? <> · {t("weekCount", { count: summary.weekCount })}</> : null}
              </p>
            ) : null}
          </header>

          <VideoSection key={coin} coinName={page.searchName} coinNameEn={page.searchName} hideTitle collection initialPage={result} />
        </div>

        {summary && summary.channels.length > 0 ? (
          <section aria-labelledby="channels-h" className="space-y-3">
            <h2 id="channels-h" className={H2}>
              {t("channelsTitle")}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {summary.channels.map((c) => (
                <li key={c.title} className="rounded-lg border border-[var(--rz-line)] bg-[var(--rz-panel)] px-3 py-1.5 text-xs">
                  {c.title} <span className="text-[var(--rz-muted)]">{t("channelCount", { count: c.count })}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="points-h" className="space-y-3">
          <h2 id="points-h" className={H2}>
            {t("pointsTitle", { name: page.name })}
          </h2>
          <ul className="grid gap-x-8 gap-y-5 md:grid-cols-3">
            {page.points.map((p) => (
              <li key={p.title}>
                <h3 className="text-sm font-medium text-white/90">{p.title}</h3>
                <p className="mt-1.5 text-[13px] leading-6 text-[var(--rz-muted)]">{p.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="faq-h" className="space-y-3">
          <h2 id="faq-h" className={H2}>
            {t("faqTitle")}
          </h2>
          <div className="divide-y divide-[var(--rz-line)] border-y border-[var(--rz-line)]">
            {page.faq.map((f) => (
              <div key={f.q} className="py-3.5">
                <h3 className="text-sm font-medium text-white/90">{f.q}</h3>
                <p className="mt-1.5 text-[13px] leading-6 text-[var(--rz-muted)]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <nav aria-labelledby="others-h" className="space-y-3">
          <h2 id="others-h" className={H2}>
            {t("otherCoins")}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {getCoinVideoPages(locale)
              .filter((p) => p.slug !== coin)
              .map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/videos/${p.slug}`}
                    className="block rounded-lg border border-[var(--rz-line)] px-3 py-2 text-xs text-[var(--rz-muted)] transition hover:border-[var(--rz-line-strong)] hover:text-white"
                  >
                    {t("coinSection", { name: p.name })}
                  </Link>
                </li>
              ))}
          </ul>
        </nav>

        <p className="text-[11px] leading-5 text-[var(--rz-muted)]">{t("disclaimer")}</p>
      </main>
    </RaisePageShell>
  );
}
