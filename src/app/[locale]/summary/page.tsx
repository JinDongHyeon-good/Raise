import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PublicSummaryCard } from "@/components/raise/public-summary-card";
import { RaisePageShell } from "@/components/raise/raise-chrome";
import { listPublicSummaries } from "@/lib/public-summaries";
import { buildPageMetadata } from "@/lib/seo";
import { toRoutedLocale } from "@/lib/seo-i18n";
import { Link } from "@/navigation";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

/** Amplify 는 ISR 캐시를 갱신하지 않아 요청마다 그린다 (새 요약이 바로 보이게) */
export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

function parsePage(raw: string | string[] | undefined) {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(n) && n > 1 && n < 10_000 ? n : 1;
}

const pagePath = (page: number) => (page > 1 ? `/summary?page=${page}` : "/summary");

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const locale = toRoutedLocale((await params).locale);
  const page = parsePage((await searchParams).page);
  const t = await getTranslations({ locale, namespace: "summaries" });
  return buildPageMetadata({
    locale,
    title: t("listMetaTitle"),
    description: t("listMetaDescription"),
    path: pagePath(page),
    // 정하지 않으면 사이트 공통 키워드(바이비트 레퍼럴 포함)를 물려받는다
    keywords: t("keywords").split(", "),
  });
}

export default async function SummaryListPage({ params, searchParams }: Props) {
  const { locale: rawLocale } = await params;
  setRequestLocale(rawLocale);
  const locale = toRoutedLocale(rawLocale);
  const page = parsePage((await searchParams).page);
  const t = await getTranslations({ locale, namespace: "summaries" });
  const { items, total } = await listPublicSummaries({ lang: locale, page, limit: PAGE_SIZE });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > pages) notFound();
  const pagerClass =
    "rounded-xl border border-[var(--rz-line)] px-4 py-2.5 text-white transition hover:border-[var(--rz-line-strong)]";

  return (
    <RaisePageShell plain hideReferral>
      <main className="rz-container space-y-6 pb-16 pt-7 sm:py-12">
        <header className="max-w-2xl space-y-2">
          <h1 className="font-[family-name:var(--font-brand-display)] text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {t("listTitle")}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--rz-muted)]">{t("listLead")}</p>
        </header>

        {items.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <li key={item.videoId}>
                <PublicSummaryCard item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-[var(--rz-line)] bg-[var(--rz-panel)] p-6 text-center text-sm text-[var(--rz-muted)]">
            {t("empty")}
          </p>
        )}

        {pages > 1 ? (
          <nav className="flex items-center justify-center gap-4 text-sm" aria-label={t("pageLabel", { page, total: pages })}>
            {page > 1 ? (
              <Link href={pagePath(page - 1)} rel="prev" className={pagerClass}>
                {t("prev")}
              </Link>
            ) : null}
            <span className="text-[var(--rz-muted)]">{t("pageLabel", { page, total: pages })}</span>
            {page < pages ? (
              <Link href={pagePath(page + 1)} rel="next" className={pagerClass}>
                {t("next")}
              </Link>
            ) : null}
          </nav>
        ) : null}
      </main>
    </RaisePageShell>
  );
}
