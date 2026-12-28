import { cache } from "react";
import productCopy from "@/content/store-products.json";
import reviewCopy from "@/content/store-reviews.json";

export type StoreProduct = {
  id: number;
  name: string;
  short: string;
  list_price: number;
  price: number;
  /** 첫 번째가 대표 사진. 슈퍼베이스 저장소 주소다 */
  images: { url: string; alt: string }[];
};

export type StoreReview = {
  id: number;
  product_id: number;
  /** 네이버가 가려 준 아이디 */
  reviewer: string;
  /** 고객이 쓴 그대로 */
  content: string;
  images: { url: string; alt: string }[];
};

/**
 * 슈퍼베이스에서 읽는다. 대시보드에서 고치면 한 시간 안에 사이트에 반영된다.
 * 환경변수가 없거나 응답이 없으면 마지막으로 동기화한 사본(scripts/sync-store.py, sync-reviews.py 가 만든다)을 쓴다.
 */
async function read<T>(query: string, copy: T[]): Promise<T[]> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return copy;
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/rest/v1/${query}&order=sort_order`, {
      headers: { apikey: key }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows: T[] = await res.json();
    return rows.length ? rows : copy;
  } catch (e) {
    console.warn("슈퍼베이스를 읽지 못해 사본을 씁니다:", e);
    return copy;
  }
}

export const getStoreProducts = cache(() => read<StoreProduct>("melo_products?select=id,name,short,list_price,price,images", productCopy));
export const getStoreReviews = cache(() => read<StoreReview>("melo_reviews?select=id,product_id,reviewer,content,images", reviewCopy));
