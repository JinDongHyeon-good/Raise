import Link from "next/link";
import { ContactBand } from "@/components/site-footer";
import { SectionBg } from "@/components/section-bg";
import { Crumbs, ProductList, Sections } from "@/components/ui";
import { products } from "@/content/products";
import { pageMeta } from "@/lib/seo";
import { won } from "@/lib/site";

export const metadata = pageMeta({ title: "헬륨풍선 상품·가격 | 레터링풍선, 마카롱풍선, 로또풍선", description: "멜로벌룬에서 주문할 수 있는 레터링풍선, 마카롱풍선, 로또풍선, 다발풍선 세트, 하트 헬륨풍선의 가격과 크기, 배송 방법을 한눈에 비교하세요.", path: "/products" });

export default function ProductsPage() {
  return (
    <>
      <div className="scene top"><SectionBg name="product" eager /><div className="wrap">
        <Crumbs items={[{ label: "풍선 상품", href: "/products" }]} />
        <div style={{ padding: "28px 0 40px" }}>
          <h1>헬륨풍선 상품과 가격</h1>
          <p className="lead">축 칠순, 젠더리빌, 로또풍선을 가장 많이 만듭니다. 가격이 적힌 상품을 누르면 스마트스토어 상세페이지로 바로 이동합니다.</p>
        </div>
        <ProductList />
        <p className="small" style={{ marginTop: 28 }}>할인과 옵션에 따라 금액이 달라질 수 있습니다. <Link className="text-link" href="/occasions/gender-reveal">젠더리빌 풍선</Link>도 스마트스토어에서 주문하실 수 있습니다.</p>
      </div></div>
      <section className="section">
        <div className="wrap narrow prose">
          <Sections items={[
            { h: "한눈에 비교하기", table: { head: ["상품", "크기", "가격", "받는 방법"], rows: products.map((p) => [p.name, p.size, won(p.price), p.delivery]) } },
            { h: "처음이라면 이렇게 고르세요", list: ["문구를 또렷하게 남기고 싶다면 마카롱풍선", "풍선 하나로 화려하게 꾸미고 싶다면 투명 레터링풍선", "부모님 생신이나 용돈 이벤트라면 로또풍선", "서울에서 돌잔치나 파티를 한다면 다발풍선 세트", "아이들에게 나눠 줄 풍선이라면 젤리하트"] },
          ]} />
          <p><Link className="btn btn-line" href="/make">내 문구로 미리보기</Link></p>
        </div>
      </section>
      <ContactBand from="products_bottom" />
    </>
  );
}
