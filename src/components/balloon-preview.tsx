"use client";

import Image from "next/image";
import { FONTS, INKS, TYPES, getType, typeKeys, type TypeKey } from "@/content/balloon-types";
import { BalloonText } from "./balloon-text";

const BALLS = ["#d8453e", "#3c6fc4", "#ee7b30", "#8a3fa0", "#e0a526", "#3c6fc4"];

/** 풍선 그림 위에 색·문구·번호를 겹쳐 보여 준다 */
export function BalloonPreview({ type, text, ink, color, font, number = "", write, eager, lazy, sizes = "380px" }: { type: TypeKey; text: string; ink?: string; color?: string; font?: string; number?: string; write?: boolean; eager?: boolean; lazy?: boolean; sizes?: string }) {
  const t = getType(type);
  const tint = t.colors?.find(([n]) => n === color) ?? (color ? t.colors?.[0] : undefined);
  const inkHex = INKS.find(([n]) => n === ink)?.[1] ?? (t.whiteInk || tint?.[0] === "블랙" ? "#ffffff" : INKS[0][1]);
  const f = FONTS.find((x) => x.label === font) ?? FONTS[0] ?? { css: "var(--pen)", scale: 1 };
  const mask = `url(/img/${t.img}-480.webp)`;
  return (
    <div className="preview">
      <Image src={`/img/${t.img}`} alt={`${t.label} 미리보기`} width={1024} height={1536} sizes={sizes} loading={lazy ? "lazy" : "eager"} fetchPriority={eager ? "high" : undefined} />
      {tint && <div className="preview-tint" style={{ background: tint[1], clipPath: t.clip, maskImage: mask, WebkitMaskImage: mask }} />}
      <div className="preview-text" style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.w}%`, aspectRatio: type === "bubble" ? "1.35" : "1" }}>
        <BalloonText text={text} color={inkHex} font={f.css} scale={f.scale} max={t.max} write={write} />
      </div>
      {type === "lotto" && number && (
        <svg className="preview-balls" viewBox="0 0 100 18" role="img" aria-label={`번호 ${number}`}>
          {[...number].map((n, i, a) => (
            <g key={i} transform={`translate(${50 + (i - (a.length - 1) / 2) * 16} 9)`}>
              <circle r="7.4" fill={BALLS[i % BALLS.length]} />
              <text textAnchor="middle" dominantBaseline="central" fill="#fff" style={{ font: "800 9px var(--sans)" }}>{n}</text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}

/** 풍선 그림을 눌러 타입을 고른다 */
export function TypePicker({ name, value, onChange }: { name: string; value: TypeKey; onChange: (k: TypeKey) => void }) {
  return (
    <fieldset className="types">
      <legend>풍선 종류</legend>
      <div>
        {typeKeys.map((k) => (
          <label key={k}>
            <input type="radio" name={name} checked={value === k} onChange={() => onChange(k)} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <i><img src={`/img/${TYPES[k].img}-240.webp`} alt="" width={240} height={360} loading="lazy" decoding="async" /></i>
            <span>{TYPES[k].short}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
