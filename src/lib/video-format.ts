/** 영상 카드에 쓰는 타입과 표시 형식 — 서버(모아보기 페이지)·클라이언트(영상 목록) 공용 */
export type Video = {
  id: string;
  title: string;
  channelTitle: string;
  channelId?: string;
  publishedAt: string;
  thumbnail: string;
  viewCount: number | null;
  duration: string | null;
};

/** 서버가 미리 받아 둔 검색 첫 페이지 */
export type VideoPage = { query: string; videos: Video[]; nextPageToken: string | null };

/** 조회수 — ko: 1.2만회 / en: 12K views */
export function formatCount(n: number | null, locale = "ko") {
  if (n === null) return "";
  if (locale !== "ko") {
    const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
    return `${compact} ${n === 1 ? "view" : "views"}`;
  }
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(1)}억회`;
  if (n >= 10_000) return `${(n / 10_000).toFixed(n >= 100_000 ? 0 : 1)}만회`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}천회`;
  return `${n}회`;
}

export function formatDuration(iso: string | null) {
  if (!iso) return "";
  const m = iso.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return "";
  const [, d, h, min, s] = m.map((v) => Number(v ?? 0));
  const hours = d * 24 + h;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(min)}:${pad(s)}` : `${min}:${pad(s)}`;
}

/** 업로드 시점 — ko: 3시간 전 / en: 3 hours ago */
export function timeAgo(iso: string, locale = "ko") {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60_000);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);
  const mon = Math.floor(day / 30);
  if (locale !== "ko") {
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "always" });
    if (min < 60) return rtf.format(-Math.max(1, min), "minute");
    if (hr < 24) return rtf.format(-hr, "hour");
    if (day < 30) return rtf.format(-day, "day");
    return mon < 12 ? rtf.format(-mon, "month") : rtf.format(-Math.floor(mon / 12), "year");
  }
  if (min < 60) return `${Math.max(1, min)}분 전`;
  if (hr < 24) return `${hr}시간 전`;
  if (day < 30) return `${day}일 전`;
  return mon < 12 ? `${mon}개월 전` : `${Math.floor(mon / 12)}년 전`;
}
