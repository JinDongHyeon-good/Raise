/** 공유 이미지에 넣을 제목·사진 목록을 JSON 으로 내보낸다 (scripts/generate-og.py 가 읽는다) */
import { guides } from "../src/content/guides.ts";
import { occasions } from "../src/content/occasions.ts";
import { phraseSets } from "../src/content/phrases.ts";
import { products } from "../src/content/products.ts";
const img = (s: string) => occasions.find((o) => o.slug === s)!.image;
const out = [
  { key: "home", title: "레터링 헬륨풍선\n주문 제작", sub: "생일, 돌잔치, 환갑, 젠더리빌", image: "real-soyul" },
  { key: "products", title: "헬륨풍선\n상품과 가격", sub: "레터링 · 마카롱 · 로또풍선", image: "real-haru" },
  { key: "occasions", title: "행사별 풍선\n고르기", sub: "생일부터 개업까지", image: "wedding" },
  { key: "phrases", title: "풍선 문구 모음", sub: "누르면 풍선에 적어 볼 수 있어요", image: "g-phrase" },
  { key: "guide", title: "풍선 만들기와\n보관법", sub: "직접 꾸미는 분들을 위한 가이드", image: "g-diy" },
  { key: "make", title: "내 문구로 풍선\n만들어 보기", sub: "레터링풍선 미리보기", image: "birthday" },
  { key: "order", title: "풍선 주문 방법", sub: "전국 택배 · 픽업 · 퀵", image: "g-shop" },
  { key: "seoul", title: "서울 헬륨풍선\n픽업과 퀵", sub: "중랑구 상봉동", image: "real-bunch" },
  { key: "faq", title: "자주 묻는 질문", sub: "주문 · 배송 · 보관", image: "real-jinwoo" },
  { key: "contact", title: "문자 주시는 게\n가장 편해요", sub: "010-3849-4814", image: "real-wedding" },
  { key: "about", title: "서울 중랑구\n레터링풍선 스토어", sub: "멜로벌룬 소개", image: "real-soyul" },
  { key: "privacy", title: "개인정보 안내", sub: "", image: "g-phrase" },
  ...products.map((p) => ({ key: `products-${p.slug}`, title: p.name, sub: p.size, image: p.image })),
  ...occasions.map((o) => ({ key: `occasions-${o.slug}`, title: o.h1, sub: `${o.name} 풍선`, image: o.image })),
  ...phraseSets.map((s) => ({ key: `phrases-${s.slug}`, title: s.h1, sub: `${s.groups.flatMap((g) => g.items).length}가지 추천 문구`, image: img(s.occasion) })),
  ...guides.map((g) => ({ key: `guide-${g.slug}`, title: g.name, sub: "멜로벌룬 풍선 가이드", image: g.image })),
];
console.log(JSON.stringify(out));
