import { localizedPath } from "@/i18n/routing";
import { getSiteUrl, SERVICE_NAME } from "@/lib/brand";
import { bybitGuideUpdated, getBybitGuides } from "@/lib/bybit-guides";
import { BYBIT_GUIDE_UPDATED } from "@/lib/bybit-signup-manual";

/**
 * RSS 피드 — 네이버 서치어드바이저 'RSS 제출'용. 바이비트 가입 안내와 세부 가이드(한국어·영어)를 싣는다.
 * 네이버는 RSS 로 새 글·수정 글을 더 빨리 수집한다.
 */
export const dynamic = "force-static";

function esc(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function GET() {
  const site = getSiteUrl();
  const items: Array<{ title: string; link: string; description: string; date: string }> = [
    {
      title: "바이비트 추천인 코드 XQZZ6O · 가입 방법 가이드",
      link: `${site}${localizedPath("/bybit", "ko")}`,
      description: "바이비트(Bybit) 추천인 코드 XQZZ6O. 회원가입 단계, 추천인 코드 입력 위치, KYC, 보안 설정까지.",
      date: BYBIT_GUIDE_UPDATED,
    },
    {
      title: "Bybit Referral Code XQZZ6O: How to Sign Up",
      link: `${site}${localizedPath("/bybit", "en")}`,
      description: "Bybit referral code XQZZ6O — where to enter it, sign-up steps, KYC and 2FA.",
      date: BYBIT_GUIDE_UPDATED,
    },
  ];
  for (const locale of ["ko", "en"] as const) {
    for (const g of getBybitGuides(locale)) {
      items.push({
        title: g.metaTitle,
        link: `${site}${localizedPath(`/bybit/${g.slug}`, locale)}`,
        description: g.description,
        date: bybitGuideUpdated(g),
      });
    }
  }
  items.sort((a, b) => b.date.localeCompare(a.date));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(`${SERVICE_NAME} — 바이비트 가이드`)}</title>
<link>${esc(`${site}/bybit`)}</link>
<description>${esc("바이비트 가입·추천인 코드·입출금·수수료·선물·카피트레이딩 가이드")}</description>
<language>ko</language>
<atom:link href="${esc(`${site}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items
  .map(
    (i) => `<item>
<title>${esc(i.title)}</title>
<link>${esc(i.link)}</link>
<guid isPermaLink="true">${esc(i.link)}</guid>
<description>${esc(i.description)}</description>
<pubDate>${new Date(`${i.date}T00:00:00+09:00`).toUTCString()}</pubDate>
</item>`,
  )
  .join("\n")}
</channel>
</rss>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
