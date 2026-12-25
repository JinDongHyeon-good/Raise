/**
 * 자동 요약 — 최근 인기 영상을 골라 공개 요약 페이지(/summary)에 올릴 요약을 만든다 (서버 전용)
 *
 * 하루 한도(KST, AUTO_SUMMARY_DAILY_LIMIT)만큼만 만든다. 동시에 여러 번 불려도 넘지 않게 영상마다 DB(ai_take)에서 허가를 받는다.
 * 예약 실행(supabase/sql/auto_summary_cron.sql)이 하루 RUNS_PER_DAY 번 불러 한도를 나눠 쓴다
 * — 한꺼번에 돌리면 Gemini 분당 한도에 걸리고, 나눠야 그날 새로 올라온 영상도 잡는다.
 * YouTube 할당량은 검색 한 번에 101 units.
 */
import { takeAi } from "@/lib/ai-hard-limit";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";
import { ensureSummary, SummaryRejectedError, type SummaryJob, type SummaryLang } from "@/lib/video-summary";
import { parseIsoDuration, searchRecentPopular, type YoutubeVideo } from "@/lib/youtube";

const HOUR = 60 * 60 * 1000;
const DEFAULT_DAILY_LIMIT = 10;
const MAX_DAILY_LIMIT = 20;
/** 예약 SQL 의 하루 실행 횟수와 같게 */
const RUNS_PER_DAY = 5;

const RECENT_MS = 48 * HOUR;
/** 짧으면 요약할 내용이 없고, 길면 비용이 길이만큼 는다 */
const MIN_SEC = 4 * 60;
const MAX_SEC = 30 * 60;
/** Amplify 가 30초에 응답을 끊는다 — 이 시간이 지나면 새 영상을 시작하지 않는다 */
const START_BEFORE_MS = 15_000;
/** 이보다 오래 갱신이 없는 자동 작업은 멈춘 것으로 보고 다시 깨운다 */
const STUCK_MS = 10 * 60 * 1000;

type Target = {
  id: string;
  query: string;
  lang: SummaryLang;
  /** 하루 한도를 나누는 비율 */
  weight: number;
  minViews: number;
  /** 제목에 이 주제가 있어야 한다 (검색은 관련 없는 인기 영상도 섞어 준다) */
  topic: RegExp;
};

const TARGETS: readonly Target[] = [
  { id: "ko-bitcoin", query: "비트코인 분석", lang: "ko", weight: 3, minViews: 1000, topic: /비트코인|비트|btc|bitcoin/i },
  { id: "en-bitcoin", query: "bitcoin price prediction", lang: "en", weight: 3, minViews: 5000, topic: /bitcoin|btc|crypto/i },
  { id: "ko-altcoin", query: "리플 이더리움 전망", lang: "ko", weight: 2, minViews: 1000, topic: /리플|이더리움|솔라나|알트|도지|xrp|eth|sol/i },
  { id: "ko-us-stock", query: "나스닥 미국주식 전망", lang: "ko", weight: 2, minViews: 1000, topic: /나스닥|미국\s?주식|미국\s?증시|s&p|엔비디아|테슬라|미장/i },
];

/** 제목 글자로 언어를 가른다 — 검색의 지역·언어 설정은 참고만 되어 다른 언어 영상이 섞인다 */
const TITLE_LANG: Record<SummaryLang, RegExp> = {
  ko: /[가-힣]/,
  // 영어 알파벳 말고 다른 글자(é, ñ, 한글, 힌디어 …)가 없는 제목
  en: /^(?:[a-zA-Z]|\P{L})+$/u,
};

export function autoSummaryDailyLimit() {
  const raw = process.env.AUTO_SUMMARY_DAILY_LIMIT?.trim();
  const n = raw ? Number(raw) : DEFAULT_DAILY_LIMIT;
  // 잘못 적은 값으로 비용이 나가지 않게 0(끔)으로 본다
  if (!Number.isInteger(n) || n < 0) return 0;
  return Math.min(n, MAX_DAILY_LIMIT);
}

/** 오늘 0시(KST)의 시각 */
function kstMidnight(now: number) {
  const offset = 9 * HOUR;
  return Math.floor((now + offset) / (24 * HOUR)) * 24 * HOUR - offset;
}

type AutoRow = Pick<SummaryJob, "videoId" | "status" | "channelTitle" | "createdAt" | "updatedAt"> & {
  auto: string;
  lang: SummaryLang | null;
};

function requireAdmin() {
  const admin = getSupabaseAdminClient();
  if (!admin) throw new Error("SUPABASE_SECRET_KEY가 없습니다.");
  return admin;
}

/** 최근 이틀 안에 자동으로 만든 작업. 조회에 실패하면 던진다 — 몇 개 만들었는지 모르면 만들지 않는다 */
async function recentAutoJobs(now: number): Promise<AutoRow[]> {
  const { data, error } = await requireAdmin()
    .from("YOUTUBE_SEARCH_CACHE")
    .select(
      "auto:payload->>auto, lang:payload->>lang, videoId:payload->>videoId, status:payload->>status, channelTitle:payload->>channelTitle, createdAt:payload->createdAt, updatedAt:payload->updatedAt",
    )
    .like("query_key", "summary:v1:%")
    .not("payload->>auto", "is", null)
    .gte("payload->createdAt", now - 48 * HOUR)
    .returns<AutoRow[]>();
  if (error) throw new Error(`자동 요약 기록 조회 실패: ${error.message}`);
  return data ?? [];
}

/** 이미 요약 작업이 있는 영상 ID (언어·성공 여부와 무관) */
async function alreadySummarized(ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const { data, error } = await requireAdmin()
    .from("YOUTUBE_SEARCH_CACHE")
    .select("query_key")
    .in("query_key", ids.flatMap((id) => [`summary:v1:${id}`, `summary:v1:${id}:en`]))
    .returns<Array<{ query_key: string }>>();
  if (error) throw new Error(`요약 여부 조회 실패: ${error.message}`);
  return new Set((data ?? []).map((r) => r.query_key.split(":")[2]));
}

async function candidatesFor(target: Target, usedChannels: ReadonlySet<string>): Promise<YoutubeVideo[]> {
  const videos = (await searchRecentPopular(target.query, target.lang, RECENT_MS)).filter((v) => {
    const sec = parseIsoDuration(v.duration);
    return (
      sec >= MIN_SEC &&
      sec <= MAX_SEC &&
      (v.viewCount ?? 0) >= target.minViews &&
      target.topic.test(v.title) &&
      TITLE_LANG[target.lang].test(v.title) &&
      !usedChannels.has(v.channelTitle)
    );
  });
  const done = await alreadySummarized(videos.map((v) => v.id));
  return videos.filter((v) => !done.has(v.id));
}

export type AutoSummaryVideo = { target: string; videoId: string; title: string; channelTitle: string; viewCount: number | null; durationSec: number };
export type AutoSummaryReport = {
  dryRun: boolean;
  dailyLimit: number;
  /** 실행 전에 오늘 이미 만든 수 */
  madeToday: number;
  resumed: string[];
  /** 시작한 영상 (dryRun 이면 시작했을 영상) */
  started: AutoSummaryVideo[];
  errors: string[];
};

export async function runAutoSummary({ dryRun = false }: { dryRun?: boolean } = {}): Promise<AutoSummaryReport> {
  const now = Date.now();
  const dailyLimit = autoSummaryDailyLimit();
  const report: AutoSummaryReport = { dryRun, dailyLimit, madeToday: 0, resumed: [], started: [], errors: [] };
  if (dailyLimit === 0) return report;
  // 모의 실행도 YouTube 할당량을 쓰므로 함께 센다
  if (!(await takeAi("auto_run"))) {
    report.errors.push("실행 횟수 한도에 닿았습니다.");
    return report;
  }

  const jobs = await recentAutoJobs(now);
  const today = jobs.filter((j) => j.createdAt >= kstMidnight(now));
  report.madeToday = today.length;

  // 브라우저가 상태를 물어보는 보통 요약과 달리 아무도 깨워 주지 않으므로, 멈춘 작업을 여기서 다시 깨운다
  const stuck = jobs.filter((j) => j.status !== "done" && j.status !== "failed" && now - j.updatedAt > STUCK_MS).slice(0, 4);
  for (const job of stuck) {
    if (!dryRun) await ensureSummary(job.videoId, job.lang ?? "ko");
    report.resumed.push(job.videoId);
  }

  const quota = Math.min(Math.ceil(dailyLimit / RUNS_PER_DAY), dailyLimit - today.length);
  if (quota <= 0) return report;

  // 비율에 비해 오늘 덜 만든 주제부터, 한 번 실행에 주제당 하나씩
  const share = (t: Target) => today.filter((j) => j.auto === t.id).length / t.weight;
  const order = [...TARGETS].sort((a, b) => share(a) - share(b));
  const usedChannels = new Set(today.map((j) => j.channelTitle));

  for (const target of order) {
    if (report.started.length >= quota || Date.now() - now > START_BEFORE_MS) break;
    let candidates: YoutubeVideo[];
    try {
      candidates = await candidatesFor(target, usedChannels);
    } catch (error) {
      report.errors.push(`${target.id}: ${error instanceof Error ? error.message : String(error)}`);
      continue;
    }
    for (const v of candidates.slice(0, 3)) {
      try {
        if (!dryRun) {
          if (!(await takeAi("auto_video", dailyLimit))) return report; // 다른 실행이 오늘 몫을 다 썼다
          await ensureSummary(v.id, target.lang, { auto: target.id });
        }
      } catch (error) {
        if (error instanceof SummaryRejectedError) continue; // 삭제·라이브 등 — 다음 후보로
        // 워커 호출 실패 등은 다른 영상도 같으므로 멈춘다 (저장된 작업은 다음 실행이 다시 깨운다)
        report.errors.push(`${target.id}/${v.id}: ${error instanceof Error ? error.message : String(error)}`);
        return report;
      }
      usedChannels.add(v.channelTitle);
      report.started.push({
        target: target.id,
        videoId: v.id,
        title: v.title,
        channelTitle: v.channelTitle,
        viewCount: v.viewCount,
        durationSec: parseIsoDuration(v.duration),
      });
      break;
    }
  }
  return report;
}
