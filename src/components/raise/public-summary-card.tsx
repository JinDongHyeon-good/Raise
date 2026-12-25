"use client";

import { STANCE_COLOR, stanceDirection } from "@/components/raise/video-summary-panel";
import type { PublicSummary } from "@/lib/public-summaries";
import { Link } from "@/navigation";

/** 요약 목록의 카드 하나 */
export function PublicSummaryCard({ item, headingLevel = "h2" }: { item: PublicSummary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const dir = item.stance ? stanceDirection(item.stance.label) : null;
  return (
    <Link
      href={`/summary/${item.videoId}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--rz-line)] bg-[var(--rz-panel)] transition hover:border-[var(--rz-line-strong)]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- 유튜브 썸네일은 유튜브 서버에서 바로 보여 준다 */}
      <img
        src={`https://i.ytimg.com/vi/${item.videoId}/mqdefault.jpg`}
        alt=""
        width={320}
        height={180}
        loading="lazy"
        className="aspect-video w-full object-cover"
      />
      <div className="flex flex-1 flex-col gap-2 p-3.5 sm:p-4">
        <p className="flex items-center justify-between gap-2 text-xs text-[var(--rz-muted)]">
          <span className="truncate">{item.channelTitle}</span>
          {item.stance ? (
            <span className={`shrink-0 font-semibold ${dir ? STANCE_COLOR[dir] : "text-white/80"}`}>{item.stance.label}</span>
          ) : null}
        </p>
        <Heading className="line-clamp-2 text-sm font-semibold leading-snug text-white">{item.title}</Heading>
        <p className="line-clamp-3 text-xs leading-5 text-[var(--rz-muted)]">{item.overview[0]?.text}</p>
      </div>
    </Link>
  );
}
