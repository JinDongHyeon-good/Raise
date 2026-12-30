# 스마트스토어 상세페이지 이미지 넣는 곳

상품별 폴더를 만들고 상세페이지 이미지를 순서대로 넣은 뒤 `pnpm store-images` 를 실행하면,
크기를 줄여 상품 페이지의 "상세 정보" 자리에 나타납니다. (jpg, png, webp / 파일 이름 순서대로)

| 상품 | 폴더 이름 |
| --- | --- |
| 레터링풍선 | `lettering-balloon` |
| 마카롱풍선 | `macaron-balloon` |
| 로또풍선 | `lotto-balloon` |
| 마카롱 다발풍선 세트 | `macaron-set` |
| 젤리하트 풍선 | `jelly-heart-balloon` |
| 젠더리빌 풍선 | `gender-balloon` |
| 웨딩 반지풍선 | `ring-balloon` |
| 숫자·다발풍선 세트 | `number-set` |
| 헬륨 코팅풍선 | `coating-balloon` |

예: `store-assets/lotto-balloon/01.jpg`, `store-assets/lotto-balloon/02.jpg`

원본 파일은 git 에 올라가지 않습니다. 새 상품은 `src/content/products.ts` 에 먼저 추가해 주세요.
