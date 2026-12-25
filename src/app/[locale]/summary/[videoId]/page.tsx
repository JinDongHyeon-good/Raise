import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PublicSummaryCard } from "@/components/raise/public-summary-card";
import { PublicSummaryView } from "@/components/raise/public-summary-view";
import { RaisePageShell } from "@/components/raise/raise-chrome";
import { JsonLd } from "@/components/seo/json-ld";
import { localizedPath } from "@/i18n/routing";
import { getLocalizedBrandName, getSiteUrl } from "@/lib/brand";
import { getPublicSummary, listPublicSummaries, type PublicSummary } from "@/lib/public-summaries";
import { buildPageMetadata } from "@/lib/seo";
import { toRoutedLocale } from "@/lib/seo-i18n";
import { Link } from "@/navigation";

type Props = { params: Promise<{ locale: string; videoId: string }> };

/** 요약·영상 상태가 바뀌면 바로 반영되게 요청마다 그린다 (Amplify 는 ISR 캐시를 갱신하지 않는다) */
export const dynamic = "force-dynamic";

const RELATED = 4;

function describe(item: PublicSummary) {
  const text = item.overview.map((o) => o.text).join(" ");
  return text.length > 155 ? `${text.slice(0, 154).trimEnd()}…` : text;
}

function duration(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = String(Math.floor(sec % 60)).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

/** 요약한 날짜 (한국 시간, YYYY-MM-DD) */
const day = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date(iso));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, videoId } = await params;
  const found = await getPublicSummary(videoId, toRoutedLocale(rawLocale));
  if (!found) return {};
  const { item, langs } = found;
  const t = await getTranslations({ locale: item.lang, namespace: "summaries" });
  const path = `/summary/${videoId}`;
  const meta = buildPageMetadata({
    locale: item.lang,
    title: t("metaTitle", { title: item.title, channel: item.channelTitle }),
    description: describe(item),
    path,
    type: "article",
    // 정하지 않으면 사이트 공통 키워드(바이비트 레퍼럴 포함)를 물려받는다
    keywords: [...new Set([item.channelTitle, ...item.levels.map((l) => l.coin), ...t("keywords").split(", ")])],
  });
  // 요약이 있는 언어만 대체 주소로 알린다. 다른 언어 주소로 들어오면 요약이 쓰인 언어의 주소가 대표 주소다
  return {
    ...meta,
    alternates: {
      canonical: localizedPath(path, item.lang),
      languages: Object.fromEntries(langs.map((l) => [l, localizedPath(path, l)])),
    },
  };
}

function summaryJsonLd(item: PublicSummary, labels: { home: string; list: string }) {
  const site = getSiteUrl();
  const url = `${site}${localizedPath(`/summary/${item.videoId}`, item.lang)}`;
  const org = {
    "@type": "Organization",
    name: getLocalizedBrandName(item.lang),
    url: `${site}${localizedPath("/", item.lang)}`,
  };
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "@id": `${url}#article`,
      mainEntityOfPage: url,
      headline: item.title,
      description: describe(item),
      inLanguage: item.lang,
      datePublished: item.createdAt,
      dateModified: item.updatedAt,
      author: org,
      publisher: org,
      image: `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`,
      isBasedOn: `https://www.youtube.com/watch?v=${item.videoId}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: labels.home, item: org.url },
        { "@type": "ListItem", position: 2, name: labels.list, item: `${site}${localizedPath("/summary", item.lang)}` },
        { "@type": "ListItem", position: 3, name: item.title, item: url },
      ],
    },
  ];
}

export default async function SummaryPage({ params }: Props) {
  const { locale: rawLocale, videoId } = await params;
  setRequestLocale(rawLocale);
  const locale = toRoutedLocale(rawLocale);
  const found = await getPublicSummary(videoId, locale);
  if (!found) notFound();
  const { item } = found;
  const t = await getTranslations({ locale, namespace: "summaries" });
  const tItem = await getTranslations({ locale: item.lang, namespace: "summaries" });
  // 관련 목록은 곁가지 — 실패해도 본문은 보여 준다
  const related = await listPublicSummaries({ lang: locale, limit: RELATED + 1 })
    .then((r) => r.items.filter((v) => v.videoId !== videoId).slice(0, RELATED))
    .catch(() => []);

  return (
    <RaisePageShell plain hideReferral>
      <JsonLd data={summaryJsonLd(item, { home: tItem("breadcrumbHome"), list: tItem("breadcrumbList") })} />
      <main className="rz-container pb-16 pt-7 sm:py-12">
        <article className="mx-auto flex w-full max-w-3xl flex-col gap-5">
          <header className="space-y-3">
            <nav aria-label="breadcrumb" className="text-[11px] text-[var(--rz-muted)]">
              <Link href="/" className="hover:text-white">
                {t("breadcrumbHome")}
              </Link>
              <span className="mx-1.5" aria-hidden>
                ›
              </span>
              <Link href="/summary" className="hover:text-white">
                {t("breadcrumbList")}
              </Link>
            </nav>
            <h1 className="break-words font-[family-name:var(--font-brand-display)] text-[1.4rem] font-semibold leading-snug tracking-tight text-white sm:text-[1.75rem]">
              {item.title}
            </h1>
            <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--rz-muted)]">
              <div className="flex gap-1.5">
                <dt>{t("channel")}</dt>
                <dd className="text-white/85">
                  {item.channelUrl ? (
                    <a href={item.channelUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                      {item.channelTitle}
                    </a>
                  ) : (
                    item.channelTitle
                  )}
                </dd>
              </div>
              {item.durationSec > 0 ? (
                <div className="flex gap-1.5">
                  <dt>{t("length")}</dt>
                  <dd className="text-white/85">{duration(item.durationSec)}</dd>
                </div>
              ) : null}
              <div className="flex gap-1.5">
                <dt>{t("summarized")}</dt>
                <dd className="text-white/85">
                  <time dateTime={item.createdAt}>{day(item.createdAt)}</time>
                </dd>
              </div>
              <div className="flex gap-1.5">
                <dt>{t("source")}</dt>
                <dd>
                  <a
                    href={`https://www.youtube.com/watch?v=${item.videoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[var(--rz-accent)] underline-offset-2 hover:underline"
                  >
                    {t("watchOnYoutube")}
                  </a>
                </dd>
              </div>
            </dl>
            {item.lang !== locale ? (
              <p className="rounded-xl border border-[var(--rz-line)] bg-[var(--rz-panel)] px-3.5 py-2.5 text-xs text-[var(--rz-muted)]">
                {t("otherLang")}
              </p>
            ) : null}
          </header>

          <PublicSummaryView item={item} />

          <div className="space-y-1.5 text-xs leading-5 text-[var(--rz-muted)]">
            <p>{t("notice")}</p>
            <p>
              {t.rich("removal", {
                link: (chunks) => (
                  <Link href="/contact" className="underline underline-offset-2 hover:text-white">
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>
        </article>

        {related.length ? (
          <section aria-labelledby="related-h" className="mx-auto mt-10 max-w-3xl space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 id="related-h" className="text-[15px] font-semibold text-white sm:text-base">
                {t("related")}
              </h2>
              <Link href="/summary" className="text-xs text-[var(--rz-muted)] hover:text-white">
                {t("all")} →
              </Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {related.map((v) => (
                <li key={v.videoId}>
                  <PublicSummaryCard item={v} headingLevel="h3" />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </RaisePageShell>
  );
}
