import { faqGroups } from "@/content/faq";
import { guides } from "@/content/guides";
import { occasionKey, occasions } from "@/content/occasions";
import { phraseSets } from "@/content/phrases";
import { getPriceRows } from "@/lib/prices";
import { BUSINESS, LINKS, SITE_DESCRIPTION, SITE_NAME, SITE_NAME_EN, absoluteUrl, plainStoreUrl, won } from "@/lib/site";

export const dynamic = "force-static";
export const revalidate = 3600;

/** AI 도구가 사이트를 한 번에 파악하도록 정리한 요약 (llmstxt.org 형식). 내용은 모두 기존 콘텐츠에서 가져온다 */
export async function GET() {
  const rows = await getPriceRows();
  const link = (name: string, path: string, note: string) => `- [${name}](${absoluteUrl(path)}): ${note}`;
  const text = `# ${SITE_NAME} (${SITE_NAME_EN})

> ${SITE_DESCRIPTION}

- 위치: ${BUSINESS.address} (${BUSINESS.visit})
- 상담: 문자 ${BUSINESS.phone}, ${BUSINESS.hours}
- 받는 방법: 전국 택배, 서울 중랑구 상봉동 픽업, 서울·경기 일부 퀵. 다발풍선 세트는 픽업과 퀵만 가능
- 주문: 네이버 스마트스토어 ${plainStoreUrl()} 또는 계좌이체
- 인스타그램: ${LINKS.instagram}
- 카카오톡 채널: ${LINKS.kakao}

## 상품과 가격

옵션과 할인에 따라 금액이 달라질 수 있습니다.

${rows.map((r) => link(r.name, `/products/${r.slug}`, `${won(r.price)}, 크기 ${r.size}, 받는 방법 ${r.delivery}`)).join("\n")}

## 행사별 풍선

${occasions.map((o) => link(occasionKey(o), `/occasions/${o.slug}`, o.description)).join("\n")}

## 풍선 가이드

${guides.map((g) => link(g.name, `/guide/${g.slug}`, g.answer)).join("\n")}

## 풍선 문구 모음

${phraseSets.map((s) => link(s.name, `/phrases/${s.slug}`, s.description)).join("\n")}

## 자주 묻는 질문

${faqGroups.flatMap((g) => g.items).map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}

## 이용 안내

${link("주문·배송", "/order", "주문 순서, 받는 방법, 교환과 환불")}
${link("서울 픽업·퀵", "/seoul", "픽업 위치와 퀵 이용 방법")}
${link("멜로벌룬 소개", "/about", "가게 소개와 사업자 정보")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
