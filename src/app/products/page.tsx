import Link from "next/link";
import { ContactBand } from "@/components/site-footer";
import { Crumbs, ProductList, Sections } from "@/components/ui";
import { JsonLd } from "@/components/json-ld";
import { products } from "@/content/products";
import { pageMeta, productListLd } from "@/lib/seo";

export const metadata = pageMeta({ title: "헬륨풍선 상품·가격 | 레터링풍선, 젠더리빌, 로또풍선", description: "멜로벌룬에서 주문할 수 있는 레터링풍선, 젠더리빌 풍선, 로또풍선, 웨딩 반지풍선, 숫자·다발풍선 세트의 가격과 크기, 배송 방법을 확인하세요.", path: "/products" });

export default function ProductsPage() {
  return (
    <>
      <JsonLd data={productListLd("멜로벌룬 풍선 상품", products)} />
      <div className="scene-top"><div className="wrap">
        <Crumbs items={[{ label: "풍선 상품", href: "/products" }]} />
        <div style={{ padding: "28px 0 40px" }}>
          <h1>마음을 띄우는 헬륨풍선, 여기 다 있어요</h1>
          <p className="lead">가장 많이 찾으시는 건 축 칠순풍선, 젠더리빌 풍선, 로또풍선이에요. 모두 문구를 넣어 주문 제작해요. 누르면 스마트스토어 상세페이지가 바로 열려요.</p>
        </div>
        <ProductList />
        <p className="small" style={{ marginTop: 28 }}>할인과 옵션에 따라 금액이 달라질 수 있어요. 문구가 고민된다면 <Link className="text-link" href="/phrases">문구 모음</Link>에서 골라 보세요.</p>
      </div></div>
      <section className="section">
        <div className="wrap narrow prose">
          <Sections items={[
            { h: "크기와 가격 한눈에 비교", prices: "all" },
            { h: "처음이라면 이렇게 고르세요", list: ["문구를 또렷하게 남기고 싶다면 마카롱풍선", "풍선 하나로 화려하게 꾸미고 싶다면 투명 레터링풍선", "부모님 생신이나 용돈 이벤트라면 로또풍선", "아기 성별을 발표하는 날이라면 젠더리빌 풍선", "프로포즈나 웨딩촬영이라면 반지풍선", "집에서 찍는 50일, 백일 사진이라면 코팅풍선", "서울에서 돌잔치나 파티를 한다면 다발풍선 세트", "아이들에게 나눠 줄 풍선이라면 젤리하트"], links: products.map((p) => ({ label: `${p.name} 자세히`, href: `/products/${p.slug}` })) },
          ]} />
        </div>
      </section>
      <ContactBand from="products_bottom" />
    </>
  );
}
