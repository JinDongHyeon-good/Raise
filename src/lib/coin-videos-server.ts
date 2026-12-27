import { getTranslations } from "next-intl/server";
import type { RoutedLocale } from "@/i18n/routing";
import { type CoinVideoSlug, getCoinVideoPage } from "@/lib/coin-videos";
import type { Video, VideoPage } from "@/lib/video-format";
import { searchYoutube } from "@/lib/youtube";

/**
 * 서버가 그리는 모아보기 페이지용 결과 유효시간.
 * 검색 1번이 100 units 이고 봇도 이 페이지를 돌아다니므로 홈(3시간)보다 길게 쓴다:
 * 코인 8개 × 2개 언어 × 하루 2번 = 최대 3,200 units/일.
 */
const PAGE_MAX_AGE_MS = 12 * 60 * 60 * 1000;

export type CoinVideoResult = VideoPage & { fetchedAt: number };

/** 코인 분석 영상 첫 페이지 (최신순). 못 받으면 null — 페이지는 뜨고 목록은 브라우저가 다시 시도한다 */
export async function loadCoinVideos(
  slug: CoinVideoSlug,
  locale: RoutedLocale,
  { cacheOnly = false }: { cacheOnly?: boolean } = {},
): Promise<CoinVideoResult | null> {
  const t = await getTranslations({ locale, namespace: "video" });
  const query = t("presetAnalysis", { name: getCoinVideoPage(slug, locale).searchName });
  try {
    const found = await searchYoutube(query, { lang: locale, maxAgeMs: PAGE_MAX_AGE_MS, allowNetwork: !cacheOnly });
    if (!found) return null;
    const videos: Video[] = found.result.videos
      .map(({ id, title, channelTitle, channelId, publishedAt, thumbnail, viewCount, duration }) => ({
        id,
        title,
        channelTitle,
        channelId,
        publishedAt,
        thumbnail,
        viewCount,
        duration,
      }))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    return { query, videos, nextPageToken: found.result.nextPageToken, fetchedAt: found.result.fetchedAt };
  } catch (error) {
    console.warn(`[coin-videos] ${slug}/${locale}`, error instanceof Error ? error.message : error);
    return null;
  }
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** 목록에서 뽑은 요약: 최근 7일 영상 수, 2개 이상 나온 채널 (많은 순) */
export function summarizeCoinVideos(result: CoinVideoResult) {
  const since = Date.now() - WEEK_MS;
  const counts = new Map<string, { title: string; count: number }>();
  for (const v of result.videos) {
    const key = v.channelId || v.channelTitle;
    const entry = counts.get(key) ?? { title: v.channelTitle, count: 0 };
    entry.count += 1;
    counts.set(key, entry);
  }
  return {
    weekCount: result.videos.filter((v) => new Date(v.publishedAt).getTime() >= since).length,
    channels: [...counts.values()].filter((c) => c.count > 1).sort((a, b) => b.count - a.count).slice(0, 8),
  };
}
