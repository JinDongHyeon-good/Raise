export type Faq = { /** 질문이나 답에 없지만 검색으로 찾을 만한 말 */ k?: string; q: string; a: string };
export type LinkItem = { label: string; href: string };

export type Section = {
  h: string;
  p?: string[];
  list?: string[];
  steps?: { t: string; d: string }[];
  table?: { head: string[]; rows: string[][] };
  tip?: string;
  /** 상품 slug 를 적으면 지금 판매가로 가격표를 그린다. "all" 은 전체 상품 */
  prices?: string[] | "all";
  links?: LinkItem[];
};

export type Product = {
  slug: string;
  no: string;
  name: string;
  short: string;
  title: string;
  description: string;
  size: string;
  /** 스토어 정상가 / 판매가 */
  listPrice: number;
  price: number;
  image: string;
  imageAlt: string;
  /** 실제 제작 사진이 아니라 연출 이미지일 때 true */
  staged?: boolean;
  gallery?: { src: string; alt: string }[];
  delivery: string;
  lead: string;
  points: { t: string; d: string }[];
  sections: Section[];
  faqs: Faq[];
};

export type Occasion = {
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  image: string;
  /** 행사 고르기에 쓰는 상품 풍선(투명 배경)과 색지 색 */
  cut: string;
  alt: string;
  products: string[];
  /** phrases.ts 의 slug */
  phrases: string;
  sections: Section[];
  faqs: Faq[];
  guides: string[];
};

export type PhraseSet = {
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
  occasion: string;
  groups: { label: string; items: string[] }[];
  tips: string[];
};

export type Guide = {
  slug: string;
  category: "만들기" | "보관·이용" | "이벤트";
  name: string;
  title: string;
  description: string;
  h1: string;
  /** 검색 결과 요약에 쓰이도록 맨 위에 두는 짧은 답 */
  answer: string;
  image: string;
  alt: string;
  published: string;
  /** 내용을 크게 고친 날 */
  updated?: string;
  sections: Section[];
  faqs: Faq[];
  products: string[];
  related: string[];
  sources?: LinkItem[];
};
