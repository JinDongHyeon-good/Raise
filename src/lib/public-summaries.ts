/**
 * 공개 영상 요약 페이지(/summary, /summary/<videoId>)용 조회 — 서버 전용
 *
 * 이미 만들어진 요약(YOUTUBE_SEARCH_CACHE 의 summary:v1:*)을 읽기만 한다. 새 요약을 만들지 않으므로 AI 비용이 없다.
 * 공개하는 것: 화자의 관점, 요지, 주장 일부, 언급된 가격대, 영상 시각.
 * 공개하지 않는 것: 받아쓴 원문과 인용문(quote), 나머지 주장 — 로그인 후 요약 패널에서 본다.
 */
import { cache } from "react";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";
import { SUMMARY_VERSION, type SummaryLang, type VideoSummary, type VideoType } from "@/lib/video-summary";

/** 채널 운영자가 삭제를 요청한 영상 — 여기에 영상 ID를 넣으면 목록·상세·사이트맵에서 모두 빠진다 */
const HIDDEN_VIDEO_IDS: ReadonlySet<string> = new Set<string>([]);

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const KEY_PREFIX = "summary:v1:";
/** 로그인 없이 보여 주는 주장 수 */
const PUBLIC_POINTS = 3;

export type PublicItem = { text: string; t: number };
export type PublicLevel = { coin: string; price: string; kind: string; t: number };

export type PublicSummary = {
  videoId: string;
  lang: SummaryLang;
  title: string;
  channelTitle: string;
  channelUrl: string | null;
  durationSec: number;
  /** 요약을 만든 시각 (ISO) */
  createdAt: string;
  updatedAt: string;
  videoType: VideoType | null;
  stance: { label: string; reason: string; t: number } | null;
  overview: PublicItem[];
  points: PublicItem[];
  /** 로그인해야 보이는 주장 수 */
  hiddenPoints: number;
  levels: PublicLevel[];
};

type Row = {
  query_key: string;
  fetched_at: string;
  title: string | null;
  channelTitle: string | null;
  durationSec: number | null;
  createdAt: number | null;
  summary: VideoSummary | null;
};

// 받아쓰기(chunks)는 크고 공개하지 않으므로 필요한 항목만 고른다
const SELECT =
  "query_key, fetched_at, title:payload->>title, channelTitle:payload->>channelTitle, durationSec:payload->durationSec, createdAt:payload->createdAt, summary:payload->summary";

function parseKey(key: string): { videoId: string; lang: SummaryLang } | null {
  const [videoId, lang] = key.slice(KEY_PREFIX.length).split(":");
  if (!VIDEO_ID.test(videoId ?? "") || HIDDEN_VIDEO_IDS.has(videoId)) return null;
  return { videoId, lang: lang === "en" ? "en" : "ko" };
}

function toPublic(row: Row): PublicSummary | null {
  const key = parseKey(row.query_key);
  const s = row.summary;
  if (!key || !s || s.noSpeech || s.overview.length === 0) return null;
  return {
    ...key,
    title: row.title ?? "",
    channelTitle: row.channelTitle ?? "",
    channelUrl: null,
    durationSec: row.durationSec ?? 0,
    createdAt: new Date(row.createdAt ?? row.fetched_at).toISOString(),
    updatedAt: new Date(row.fetched_at).toISOString(),
    videoType: s.videoType ?? null,
    stance: s.stance ? { label: s.stance.label, reason: s.stance.reason, t: s.stance.t } : null,
    overview: s.overview.map(({ text, t }) => ({ text, t })),
    points: s.points.slice(0, PUBLIC_POINTS).map(({ text, t }) => ({ text, t })),
    hiddenPoints: Math.max(0, s.points.length - PUBLIC_POINTS),
    levels: s.levels.map(({ coin, price, kind, t }) => ({ coin, price, kind, t })),
  };
}

// ── 유튜브 원본 확인 ─────────────────────────────────────

type Origin = { title: string; channelTitle: string; channelUrl: string | null };
const ORIGIN_TTL_MS = 6 * 60 * 60 * 1000;
const ORIGIN_CACHE_MAX = 2000;
const originCache = new Map<string, { at: number; value: Origin | "gone" }>();

/**
 * 영상의 현재 제목·채널 (oEmbed — API 할당량을 쓰지 않음).
 * 삭제·비공개·퍼가기 금지면 "gone", 유튜브가 응답하지 않으면 null (저장된 제목을 쓴다)
 */
async function fetchOrigin(videoId: string): Promise<Origin | "gone" | null> {
  const hit = originCache.get(videoId);
  if (hit && Date.now() - hit.at < ORIGIN_TTL_MS) return hit.value;
  try {
    const watch = encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`);
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${watch}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    let value: Origin | "gone";
    if ([400, 401, 403, 404].includes(res.status)) {
      value = "gone";
    } else if (res.ok) {
      const data = (await res.json()) as { title?: string; author_name?: string; author_url?: string };
      if (!data.title || !data.author_name) return null;
      const channelUrl = data.author_url?.startsWith("https://www.youtube.com/") ? data.author_url : null;
      value = { title: data.title, channelTitle: data.author_name, channelUrl };
    } else {
      return null;
    }
    if (originCache.size >= ORIGIN_CACHE_MAX) originCache.clear();
    originCache.set(videoId, { at: Date.now(), value });
    return value;
  } catch {
    return null;
  }
}

async function withOrigin(item: PublicSummary): Promise<PublicSummary | null> {
  const origin = await fetchOrigin(item.videoId);
  if (origin === "gone") return null;
  return origin ? { ...item, ...origin } : item;
}

// ── 조회 ─────────────────────────────────────────────────

function publicRows(select: string, options?: { count: "exact" }) {
  const admin = getSupabaseAdminClient();
  if (!admin) return null;
  // 예전 형식(버전 1)은 확인 기준이 느슨해 공개하지 않는다
  return admin
    .from("YOUTUBE_SEARCH_CACHE")
    .select(select, options)
    .eq("payload->>status", "done")
    .gte("payload->summary->version", SUMMARY_VERSION);
}

/**
 * 영상 하나의 공개 요약. lang 요약이 없으면 다른 언어 요약을 돌려준다 (어느 언어인지는 결과의 lang).
 * 없으면 null. DB 오류는 던진다 — 404로 답하면 검색엔진이 페이지를 지운다.
 */
export const getPublicSummary = cache(
  async (videoId: string, lang: SummaryLang): Promise<{ item: PublicSummary; langs: SummaryLang[] } | null> => {
    if (!VIDEO_ID.test(videoId)) return null;
    const query = publicRows(SELECT);
    if (!query) return null;
    const { data, error } = await query
      .in("query_key", [`${KEY_PREFIX}${videoId}`, `${KEY_PREFIX}${videoId}:en`])
      .returns<Row[]>();
    if (error) throw new Error(`공개 요약 조회 실패: ${error.message}`);
    const items = (data ?? []).map(toPublic).filter((v) => v !== null);
    const picked = items.find((v) => v.lang === lang) ?? items[0];
    if (!picked) return null;
    const item = await withOrigin(picked);
    return item ? { item, langs: items.map((v) => v.lang) } : null;
  },
);

/** 최신순 목록 (한 언어). 지금 볼 수 없는 영상은 뺀다 */
export async function listPublicSummaries(opts: {
  lang: SummaryLang;
  page?: number;
  limit: number;
}): Promise<{ items: PublicSummary[]; total: number }> {
  const query = publicRows(SELECT, { count: "exact" });
  if (!query) return { items: [], total: 0 };
  const from = ((opts.page ?? 1) - 1) * opts.limit;
  const { data, error, count } = await query
    .like("query_key", opts.lang === "en" ? `${KEY_PREFIX}%:en` : `${KEY_PREFIX}___________`)
    .order("fetched_at", { ascending: false })
    .range(from, from + opts.limit - 1)
    .returns<Row[]>();
  if (error) {
    // 마지막 쪽을 넘어간 요청
    if (error.code === "PGRST103") return { items: [], total: 0 };
    throw new Error(`공개 요약 목록 조회 실패: ${error.message}`);
  }
  const items = await Promise.all((data ?? []).map(toPublic).filter((v) => v !== null).map(withOrigin));
  return { items: items.filter((v) => v !== null), total: count ?? 0 };
}

/** 사이트맵용 주소 목록 */
export async function listPublicSummaryPaths(): Promise<Array<{ videoId: string; langs: SummaryLang[]; updatedAt: string }>> {
  const query = publicRows("query_key, fetched_at, summary:payload->summary");
  if (!query) return [];
  const { data, error } = await query
    .like("query_key", `${KEY_PREFIX}%`)
    .order("fetched_at", { ascending: false })
    .limit(1000)
    .returns<Row[]>();
  if (error) throw new Error(error.message);
  const byId = new Map<string, { videoId: string; langs: SummaryLang[]; updatedAt: string }>();
  for (const row of data ?? []) {
    const item = toPublic(row);
    if (!item) continue;
    const entry = byId.get(item.videoId);
    if (entry) entry.langs.push(item.lang);
    else byId.set(item.videoId, { videoId: item.videoId, langs: [item.lang], updatedAt: item.updatedAt });
  }
  return [...byId.values()];
}
