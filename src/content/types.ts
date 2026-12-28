export type Faq = { q: string; a: string };
export type LinkItem = { label: string; href: string };

export type Section = {
  h: string;
  p?: string[];
  list?: string[];
  steps?: { t: string; d: string }[];
  table?: { head: string[]; rows: string[][] };
  tip?: string;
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
  tone: "ivory" | "champagne" | "greige" | "sage" | "stone" | "green";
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
  sections: Section[];
  faqs: Faq[];
  products: string[];
  related: string[];
  sources?: LinkItem[];
};
