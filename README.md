# 멜로벌룬 (MeloBalloon)

레터링 헬륨풍선 주문 제작 업체 멜로벌룬의 홍보 사이트입니다. 검색으로 들어온 사람이 행사에 맞는 풍선과 문구를 고르고, 네이버 스마트스토어 상품으로 이동해 주문합니다.

## 구성

| 주소 | 내용 |
| --- | --- |
| `/` | 대표 풍선 세 가지, 상품, 제작 사진, 리뷰와 영상 |
| `/products` | 상품 비교와 상세 |
| `/occasions` | 생일, 돌잔치, 환갑, 젠더리빌 등 행사별 풍선 |
| `/phrases` | 행사별 문구 모음 |
| `/guide` | 풍선 만들기, 보관법 |
| `/order` `/seoul` `/faq` `/contact` | 주문, 픽업, 질문, 사업자 정보 |

Next.js 16(App Router), React 19, TypeScript. 모든 페이지를 미리 만들어 두며 상품과 리뷰만 슈퍼베이스에서 읽어 한 시간마다 새로 고칩니다. AWS Amplify 로 배포합니다.

## 자주 고치는 곳

- 연락처, 사업자 정보, 스토어·SNS 링크: `src/lib/site.ts`
- 상품과 가격: `src/content/products.ts`
- 스토어 상품과 리뷰: 슈퍼베이스 `melo_products`, `melo_reviews` (`scripts/sync-store.py`, `scripts/sync-reviews.py`)
- 행사, 문구, 가이드, 질문: `src/content/*.ts`
- 스토어 상세페이지 이미지: `store-assets/README.md`

## 명령어

```bash
pnpm dev            # 개발 서버
pnpm check          # 콘텐츠 링크, 이미지, 제목 길이 검사
pnpm og             # 공유용 이미지(public/og) 다시 만들기 (Python, Pillow)
pnpm images         # public/img 의 1536px 사진에서 작은 크기 만들기 (Python, Pillow)
pnpm store-images   # 스토어 상세 이미지 변환 (Python, Pillow)
pnpm build          # 배포용 빌드
pnpm indexnow       # 배포한 뒤 네이버·빙에 새 주소 알리기
```

제목이나 상품을 바꿨다면 `pnpm check` 와 `pnpm og` 를 다시 실행하세요.
