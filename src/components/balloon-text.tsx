/** 풍선 위 글자. 줄 수와 길이에 맞춰 크기를 정한다 (100×100 좌표). */
const unit = (ch: string) => (/[가-힣ㄱ-ㅎㅏ-ㅣ○]/.test(ch) ? 1 : ch === " " ? 0.32 : /[A-Z0-9&]/.test(ch) ? 0.66 : 0.5);
const units = (s: string) => [...s].reduce((a, c) => a + unit(c), 0);

export function BalloonText({ text, color = "#1d1a22", font = "var(--pen)", scale = 1, max = 24, write = false }: { text: string; color?: string; font?: string; scale?: number; max?: number; write?: boolean }) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return null;
  const size = Math.min(max, 96 / Math.max(...lines.map(units), 1) , 84 / (lines.length * 1.15)) * scale;
  const gap = size * 1.12;
  const y0 = 50 - ((lines.length - 1) * gap) / 2;
  // write: 한 글자씩 손으로 쓰는 것처럼 나타난다
  const before = lines.map((_, i) => lines.slice(0, i).join("").length);
  return (
    <svg className="balloon-text" viewBox="0 0 100 100" role="img" aria-label={`풍선 문구: ${lines.join(" ")}`}>
      {lines.map((l, i) => (
        <text key={i} x="50" y={y0 + i * gap} textAnchor="middle" dominantBaseline="central" fill={color} style={{ fontFamily: font, fontSize: size }}>
          {write ? [...l].map((ch, k) => <tspan key={k} className="ink" style={{ animationDelay: `${0.35 + (before[i] + k) * 0.11}s` }}>{ch}</tspan>) : l}
        </text>
      ))}
    </svg>
  );
}
