import { getProduct, products } from "@/content/products";
import type { Faq } from "@/content/types";
import { won } from "./site";
import { getStoreProducts } from "./store";

const NOTE = "옵션과 할인에 따라 금액이 달라질 수 있어요.";

/** 마지막 글자에 맞춰 '이에요'나 '예요'를 붙인다. 괄호는 건너뛴다 */
function ending(text: string) {
  const code = text.replace(/\)+$/, "").slice(-1).charCodeAt(0) - 0xac00;
  return `${text}${code >= 0 && code < 11172 && code % 28 > 0 ? "이에요" : "예요"}`;
}

/** 상품 설명에 스토어의 지금 판매가를 합친다. 가격을 글에 직접 적으면 스토어와 어긋나므로 항상 여기서 가져온다 */
export async function getPriceRows(slugs?: string[]) {
  const store = await getStoreProducts();
  const list = slugs ? slugs.map(getProduct).filter((p) => !!p) : products;
  return list.map((p) => ({ slug: p.slug, name: p.name, size: p.size, delivery: p.delivery, price: store.find((x) => String(x.id) === p.no)?.price ?? p.price }));
}

export type PriceRow = Awaited<ReturnType<typeof getPriceRows>>[number];

export function priceRange(rows: PriceRow[]) {
  const all = rows.map((r) => r.price);
  return { low: Math.min(...all), high: Math.max(...all) };
}

/** 상품 하나의 가격 질문 */
export const productPriceFaq = (p: Omit<PriceRow, "slug">): Faq => ({
  q: `${p.name} 가격은 얼마인가요?`,
  a: `멜로벌룬 ${p.name} 가격은 ${won(p.price)}이에요. 크기는 ${ending(p.size)}. ${p.delivery.startsWith("스토어") ? "" : `받는 방법은 ${ending(p.delivery)}. `}${NOTE}`,
});

/** 여러 상품을 묶은 가격 질문. topic 은 '칠순풍선'처럼 사람들이 찾는 이름이다 */
export const groupPriceFaq = (topic: string, rows: PriceRow[]): Faq => ({
  k: "비용 금액 얼마 가격표",
  q: `${topic} 가격은 얼마인가요?`,
  a: `멜로벌룬에서 권하는 상품은 ${rows.map((r) => `${r.name} ${won(r.price)}`).join(", ")}이에요. 문구는 주문하실 때 적어 주세요. ${NOTE}`,
});

/** 전체 상품의 가격 질문 */
export function allPriceFaq(rows: PriceRow[]): Faq {
  const { low, high } = priceRange(rows);
  return {
    k: "비용 금액 얼마 가격표",
    q: "풍선 가격은 얼마인가요?",
    a: `멜로벌룬 풍선은 ${won(low)}부터 ${won(high)}까지 있어요. ${rows.map((r) => `${r.name} ${won(r.price)}`).join(", ")}이에요. ${NOTE}`,
  };
}
