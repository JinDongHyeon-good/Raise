/** 공유 이미지에 넣을 제목·사진 목록을 JSON 으로 내보낸다 (scripts/generate-og.py 가 읽는다) */
import { guides } from "../src/content/guides.ts";
import { occasions } from "../src/content/occasions.ts";
import { phraseSets } from "../src/content/phrases.ts";
import { products } from "../src/content/products.ts";
const cut = (s: string) => occasions.find((o) => o.slug === s)!.cut;
const PRODUCT_CUT: Record<string, string> = { "lettering-balloon": "b-wedding", "macaron-balloon": "b-haru", "lotto-balloon": "b-lotto", "macaron-set": "b-soyul", "jelly-heart-balloon": "b-heart", "gender-balloon": "b-gender-baby", "ring-balloon": "b-wedding", "number-set": "b-number", "coating-balloon": "b-coating" };
// cuts 는 배경 위에 세우는 풍선(투명 배경), image 는 둥근 액자에 넣는 사진
const out = [
  { key: "home", eye: "멜로벌룬 레터링 헬륨풍선", title: "누구를 위해\n띄워 볼까요?", sub: "", cuts: ["b-chilsun", "b-gender-baby", "b-lotto"] },
  { key: "products", title: "헬륨풍선\n상품과 가격", sub: "레터링 · 마카롱 · 로또풍선", cuts: ["b-wedding", "b-haru", "b-lotto"] },
  { key: "occasions", title: "행사별 풍선\n고르기", sub: "생일부터 개업까지", cuts: ["b-chilsun", "b-eden", "b-heart"] },
  { key: "phrases", title: "풍선 문구 모음", sub: "누르면 바로 복사돼요", cuts: ["b-dol", "b-wedding"] },
  { key: "guide", title: "풍선 만들기와\n보관법", sub: "직접 꾸미는 분들을 위한 가이드", image: "g-diy" },
  { key: "order", title: "풍선 주문 방법", sub: "전국 택배 · 픽업 · 퀵", cuts: ["b-lotto", "b-haru"] },
  { key: "seoul", title: "서울 헬륨풍선\n픽업과 퀵", sub: "중랑구 상봉동", cuts: ["b-coating", "b-soyul"] },
  { key: "faq", title: "자주 묻는 질문", sub: "주문 · 배송 · 보관", cuts: ["b-pastel", "b-number"] },
  { key: "contact", title: "문자 주시는 게\n가장 편해요", sub: "문자 · 카카오톡 문의", cuts: ["b-chilsun", "b-heart"] },
  { key: "about", title: "서울 중랑구\n레터링풍선 스토어", sub: "멜로벌룬 소개", cuts: ["b-soyul"] },
  { key: "privacy", title: "개인정보 안내", sub: "", cuts: ["d-pearl"] },
  ...products.map((p) => ({ key: `products-${p.slug}`, title: p.name, sub: p.slug === "ring-balloon" ? "프로포즈 · 웨딩촬영" : p.size, cuts: [PRODUCT_CUT[p.slug]] })),
  ...occasions.map((o) => ({ key: `occasions-${o.slug}`, title: o.h1, sub: `${o.name} 풍선`, cuts: [o.cut] })),
  ...phraseSets.map((s) => ({ key: `phrases-${s.slug}`, title: s.h1, sub: `${s.groups.flatMap((g) => g.items).length}가지 추천 문구`, cuts: [cut(s.occasion)] })),
  ...guides.map((g) => ({ key: `guide-${g.slug}`, title: g.name, sub: "멜로벌룬 풍선 가이드", image: g.image })),
];
console.log(JSON.stringify(out));
