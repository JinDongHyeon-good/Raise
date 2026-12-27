import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { locales, localizedPath } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/brand";
import { BYBIT_GUIDE_SLUGS, bybitGuideUpdated, getBybitGuide } from "@/lib/bybit-guides";
import { BYBIT_GUIDE_UPDATED } from "@/lib/bybit-signup-manual";
import { COIN_VIDEO_SLUGS } from "@/lib/coin-videos";
import { loadCoinVideos } from "@/lib/coin-videos-server";

/** 요청마다 생성 — Amplify 는 ISR 캐시를 갱신하지 않아 빌드 시점 글 목록(삭제된 글 포함)이 계속 나갔다 */
export const dynamic = "force-dynamic";

// 커뮤니티 숨김: "/community" 제외 (다시 열 때 추가)
const STATIC_PATHS: readonly string[] = ["/", "/chart", "/bybit", "/faq", "/about", "/contact", "/privacy", "/terms"];

async function fetchCommunityPosts() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  try {
    const supabase = createClient(url, key, { auth: { persistSession: false } });
    const { data } = await supabase
      .from("BOARD_POSTS")
      .select("id, updated_at, locale")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(5000);
    return (data ?? []) as Array<{ id: string; updated_at: string; locale: string | null }>;
  } catch {
    return [];
  }
}

/** 한 경로에 대해 ko·en 주소를 모두 만들고, 각 항목에 hreflang 대체 주소(ko·en·x-default)를 단다 */
function localizedEntries(
  siteUrl: string,
  path: string,
  entry: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">,
): MetadataRoute.Sitemap {
  const urlFor = (locale: (typeof locales)[number]) => new URL(localizedPath(path, locale), siteUrl).toString();
  const languages = {
    ko: urlFor("ko"),
    en: urlFor("en"),
    "x-default": urlFor("ko"),
  };
  return locales.map((locale) => ({
    ...entry,
    url: urlFor(locale),
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.flatMap((path) =>
    localizedEntries(siteUrl, path, {
      // 내용이 정해진 날짜에만 바뀌는 페이지는 실제 수정일을 준다 (매번 '지금'이면 검색엔진이 lastmod 를 무시한다)
      lastModified: path === "/bybit" ? new Date(BYBIT_GUIDE_UPDATED) : now,
      changeFrequency: path === "/" || path === "/chart" || path === "/community" ? "hourly" : "monthly",
      priority: path === "/" ? 1 : path === "/chart" || path === "/community" ? 0.9 : path === "/bybit" ? 0.9 : path === "/faq" ? 0.6 : 0.4,
    }),
  );

  const guideEntries: MetadataRoute.Sitemap = BYBIT_GUIDE_SLUGS.flatMap((slug) =>
    localizedEntries(siteUrl, `/bybit/${slug}`, {
      lastModified: new Date(bybitGuideUpdated(getBybitGuide(slug, "ko"))),
      changeFrequency: "monthly",
      priority: 0.7,
    }),
  );

  // 코인별 영상 모아보기 — 수정일은 목록에서 가장 최근 영상의 업로드 시각 (캐시만 읽고 YouTube 는 부르지 않는다)
  const newest = await Promise.all(
    COIN_VIDEO_SLUGS.map(async (slug) => {
      const [ko, en] = await Promise.all(locales.map((locale) => loadCoinVideos(slug, locale, { cacheOnly: true })));
      return { slug, date: [ko, en].map((r) => r?.videos[0]?.publishedAt ?? "").sort().at(-1) || null };
    }),
  );
  const hubDate = newest.map((n) => n.date ?? "").sort().at(-1) || null;
  const videoEntries: MetadataRoute.Sitemap = [
    ...localizedEntries(siteUrl, "/videos", {
      ...(hubDate ? { lastModified: new Date(hubDate) } : {}),
      changeFrequency: "daily",
      priority: 0.9,
    }),
    ...newest.flatMap(({ slug, date }) =>
      localizedEntries(siteUrl, `/videos/${slug}`, {
        ...(date ? { lastModified: new Date(date) } : {}),
        changeFrequency: "daily",
        priority: 0.8,
      }),
    ),
  ];

  // 커뮤니티 숨김 — 글 주소를 사이트맵에 올리지 않는다 (다시 열 때 아래 줄로 되돌리기)
  // const posts = await fetchCommunityPosts();
  const posts: Awaited<ReturnType<typeof fetchCommunityPosts>> = [];
  // 글은 쓰인 언어의 주소 하나만 올린다 (한국어 글을 /en 에 중복 노출하지 않음)
  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: new URL(localizedPath(`/community/${post.id}`, post.locale === "en" ? "en" : "ko"), siteUrl).toString(),
    lastModified: new Date(post.updated_at),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticEntries, ...videoEntries, ...guideEntries, ...postEntries];
}
