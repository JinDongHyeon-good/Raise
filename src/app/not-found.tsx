import Link from "next/link";

export const metadata = { title: "페이지를 찾을 수 없습니다", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap narrow" style={{ paddingBlock: 96 }}>
      <h1>풍선이 날아간 페이지예요</h1>
      <p className="lead">주소가 바뀌었거나 없는 페이지입니다. 아래에서 다시 찾아보세요.</p>
      <div className="btn-row"><Link className="btn btn-rose" href="/products">풍선 상품 보기</Link><Link className="btn btn-line" href="/">홈으로</Link></div>
    </div>
  );
}
