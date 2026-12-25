"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import {
  SectionTitle,
  STANCE_BG,
  STANCE_COLOR,
  stanceDirection,
  SummaryRow,
  TimeButton,
  VideoSummaryPanel,
} from "@/components/raise/video-summary-panel";
import type { PublicSummary } from "@/lib/public-summaries";

const CARD = "rounded-2xl border border-[var(--rz-line)] bg-[var(--rz-panel)] p-4 sm:p-5";

/** 영상 플레이어 + 공개 요약 + 전체 요약(로그인). 시각을 누르면 위 플레이어가 그 장면부터 재생한다 */
export function PublicSummaryView({ item }: { item: PublicSummary }) {
  const t = useTranslations("summaries");
  const ts = useTranslations("summary");
  const playerRef = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState<number | null>(null);

  const seek = (sec: number) => {
    setStart(Math.floor(sec));
    playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const dir = item.stance ? stanceDirection(item.stance.label) : null;
  const isAnalysis = !item.videoType || item.videoType === "analysis";

  return (
    <div className="space-y-4">
      <div ref={playerRef} className="aspect-video w-full overflow-hidden rounded-2xl border border-[var(--rz-line)] bg-black">
        <iframe
          key={start ?? "idle"}
          src={`https://www.youtube-nocookie.com/embed/${item.videoId}?rel=0${start === null ? "" : `&autoplay=1&start=${start}`}`}
          title={item.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>

      <div lang={item.lang} className="space-y-4 text-sm">
        {item.stance ? (
          <section
            className={`flex flex-col items-start gap-2 rounded-2xl border p-4 sm:flex-row sm:gap-3 sm:p-5 ${
              dir ? STANCE_BG[dir] : "border-[var(--rz-line)] bg-[var(--rz-panel)]"
            }`}
          >
            <TimeButton t={item.stance.t} onSeek={seek} />
            <div className="min-w-0 flex-1">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--rz-muted)]">{ts("stanceTitle")}</h2>
              <p className="mt-1 break-words leading-6 text-white">
                <b className={`text-base ${dir ? STANCE_COLOR[dir] : ""}`}>{item.stance.label}</b>
                <span className="text-[var(--rz-muted)]"> — {item.stance.reason}</span>
              </p>
            </div>
          </section>
        ) : null}

        <section className={CARD}>
          <h2>
            <SectionTitle>{isAnalysis ? ts("overviewTitle") : ts("overviewTitleInfo")}</SectionTitle>
          </h2>
          <ul className="space-y-3">
            {item.overview.map((o, i) => (
              <SummaryRow key={i} t={o.t} onSeek={seek}>
                <p className="leading-6 text-white/90">{o.text}</p>
              </SummaryRow>
            ))}
          </ul>
        </section>

        {item.points.length ? (
          <section className={CARD}>
            <h2>
              <SectionTitle>{isAnalysis ? ts("pointsTitle") : ts("pointsTitleInfo")}</SectionTitle>
            </h2>
            <ul className="space-y-3">
              {item.points.map((p, i) => (
                <SummaryRow key={i} t={p.t} onSeek={seek}>
                  <p className="leading-6 text-white/90">{p.text}</p>
                </SummaryRow>
              ))}
            </ul>
          </section>
        ) : null}

        {item.levels.length ? (
          <section className={CARD}>
            <h2>
              <SectionTitle>{ts("levelsTitle")}</SectionTitle>
            </h2>
            <ul className="divide-y divide-[var(--rz-line)]">
              {item.levels.map((l, i) => (
                <li key={i} className="flex flex-wrap items-center gap-2 py-2.5 first:pt-0 last:pb-0">
                  <TimeButton t={l.t} onSeek={seek} />
                  <span className="rounded-md bg-[var(--rz-bg)]/60 px-1.5 py-0.5 text-[11px] text-[var(--rz-muted)]">{l.kind}</span>
                  <span className="font-mono text-sm font-semibold text-white">{l.price}</span>
                  <span className="text-xs text-[var(--rz-muted)]">{l.coin}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <section aria-labelledby="full-summary-h" className="pt-2">
        <h2 id="full-summary-h" className="text-[15px] font-semibold text-white sm:text-base">
          {t("fullTitle")}
        </h2>
        <p className="mt-1 text-sm leading-6 text-[var(--rz-muted)]">{t("fullBody", { count: item.hiddenPoints })}</p>
        <VideoSummaryPanel videoId={item.videoId} onSeek={seek} onSummaryPage />
      </section>
    </div>
  );
}
