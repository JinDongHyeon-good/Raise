import { guides } from "@/content/guides";
import { occasions } from "@/content/occasions";
import { phraseSets } from "@/content/phrases";
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** 네이버 서치어드바이저에 제출하는 RSS */
export function GET() {
  const items = [
    ...guides.map((g) => ({ title: g.title, description: `${g.answer} ${g.description}`, path: `/guide/${g.slug}`, date: g.published })),
    ...occasions.map((o) => ({ title: o.title, description: `${o.lead} ${o.description}`, path: `/occasions/${o.slug}`, date: "2026-12-27" })),
    ...phraseSets.map((s) => ({ title: s.title, description: `${s.lead} ${s.description}`, path: `/phrases/${s.slug}`, date: "2026-12-27" })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${SITE_NAME}</title><link>${absoluteUrl("/")}</link><description>${esc(SITE_DESCRIPTION)}</description><language>ko</language>
<atom:link href="${absoluteUrl("/rss.xml")}" rel="self" type="application/rss+xml"/>
${items.map((i) => `<item><title>${esc(i.title)}</title><link>${absoluteUrl(i.path)}</link><guid isPermaLink="true">${absoluteUrl(i.path)}</guid><pubDate>${new Date(`${i.date}T09:00:00+09:00`).toUTCString()}</pubDate><description>${esc(i.description)}</description></item>`).join("\n")}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
