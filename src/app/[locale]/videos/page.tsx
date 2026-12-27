import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RaisePageShell } from "@/components/raise/raise-chrome";
import { JsonLd } from "@/components/seo/json-ld";
import { localizedPath } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/brand";
import { getCoinVideoPages } from "@/lib/coin-videos";
import { loadCoinVideos } from "@/lib/coin-videos-server";
import { buildPageMetadata } from "@/lib/seo";
import { toRoutedLocale } from "@/lib/seo-i18n";
import { formatCount, formatDuration, timeAgo, type Video } from "@/lib/video-format";
import { Link } from "@/navigation";

type Params = Promise<{ locale: string }>;

/** 요청마다 그린다 (이유는 [coin]/page.tsx 와 같다) */
export const dynamic = "force-dynamic";

const PER_COIN = 4;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "video.hub" });
  return buildPageMetadata({ locale, title: t("metaTitle"), description: t("metaDescription"), path: "/videos" });
}

export default async function CoinVideosHubPage({ params }: { params: Params }) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);
  const locale = toRoutedLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: "video.hub" });
  const pages = getCoinVideoPages(locale);
  const results = await Promise.all(pages.map((p) => loadCoinVideos(p.slug, locale)));

  // 여러 코인을 함께 다룬 영상은 앞 코인에서 한 번만 보여 준다
  const seen = new Set<string>();
  const sections: Array<{ page: (typeof pages)[number]; videos: Video[] }> = [];
  pages.forEach((page, i) => {
    // 하루에 여러 개 올리는 채널이 칸을 다 차지하지 않게 채널당 하나씩
    const channels = new Set<string>();
    const videos = (results[i]?.videos ?? [])
      .filter((v) => {
        const channel = v.channelId || v.channelTitle;
        if (seen.has(v.id) || channels.has(channel)) return false;
        channels.add(channel);
        return true;
      })
      .slice(0, PER_COIN);
    videos.forEach((v) => seen.add(v.id));
    if (videos.length) sections.push({ page, videos });
  });

  const site = getSiteUrl();
  const url = `${site}${localizedPath("/videos", locale)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      url,
      name: t("title"),
      description: t("metaDescription"),
      inLanguage: locale,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: pages.length,
        itemListElement: pages.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t("coinTitle", { name: p.name }),
          url: `${site}${localizedPath(`/videos/${p.slug}`, locale)}`,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t("home"), item: `${site}${localizedPath("/", locale)}` },
        { "@type": "ListItem", position: 2, name: t("nav"), item: url },
      ],
    },
  ];

  return (
    <RaisePageShell plain>
      <JsonLd data={jsonLd} />
      <main className="rz-container space-y-9 py-6 sm:py-9">
        <header className="space-y-2.5">
          <h1 className="font-[family-name:var(--font-brand-display)] text-xl font-semibold tracking-tight sm:text-2xl">{t("title")}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--rz-muted)]">{t("lead")}</p>
          <nav aria-label={t("coinNav")} className="pt-1.5">
            <ul className="flex flex-wrap gap-2">
              {pages.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/videos/${p.slug}`}
                    className="block rounded-lg border border-[var(--rz-line)] px-3 py-2 text-xs text-[var(--rz-muted)] transition hover:border-[var(--rz-line-strong)] hover:text-white"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        {sections.length === 0 ? <p className="py-10 text-center text-sm text-[var(--rz-muted)]">{t("empty")}</p> : null}

        {sections.map(({ page, videos }) => (
          <section key={page.slug} aria-labelledby={`${page.slug}-h`} className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <h2 id={`${page.slug}-h`} className="text-base font-semibold text-white sm:text-lg">
                {t("coinSection", { name: page.name })}
              </h2>
              <Link
                href={`/videos/${page.slug}`}
                aria-label={`${t("coinSection", { name: page.name })} ${t("seeAll")}`}
                className="shrink-0 text-xs text-[var(--rz-muted)] transition hover:text-white sm:text-sm"
              >
                {t("seeAll")} →
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
              {videos.map((v) => (
                <li key={v.id} className="min-w-0">
                  <Link href={`/videos/${page.slug}#v=${v.id}`} prefetch={false} className="group block">
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-[var(--rz-panel-2)] ring-1 ring-[var(--rz-line)] sm:rounded-xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={v.thumbnail}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                      {v.duration ? (
                        <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 py-0.5 font-mono text-[10px] text-white sm:bottom-1.5 sm:right-1.5 sm:px-1.5 sm:text-[11px]">
                          {formatDuration(v.duration)}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[13px] font-medium leading-snug transition group-hover:text-white sm:mt-2.5 sm:text-sm">
                      {v.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--rz-muted)] sm:mt-1 sm:text-xs">{v.channelTitle}</p>
                    <p className="truncate text-[11px] text-[var(--rz-muted)] sm:text-xs">
                      {[formatCount(v.viewCount, locale), timeAgo(v.publishedAt, locale)].filter(Boolean).join(" · ")}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="text-[11px] leading-5 text-[var(--rz-muted)]">{t("disclaimer")}</p>
      </main>
    </RaisePageShell>
  );
}
