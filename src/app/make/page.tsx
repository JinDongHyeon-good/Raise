import { Suspense } from "react";
import { Maker, MakerFromQuery } from "@/components/balloon-maker";
import { ContactBand } from "@/components/site-footer";
import { SectionBg } from "@/components/section-bg";
import { Crumbs, Sections } from "@/components/ui";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "레터링 풍선 만들기 미리보기 | 내 문구로 이벤트 풍선 디자인", description: "원하는 문구를 입력하면 레터링풍선, 마카롱풍선, 로또풍선, 젠더리빌, 하트풍선에 적힌 모습을 바로 보여 드립니다. 마음에 들면 스토어 상품으로 이어서 주문하세요.", path: "/make" });

export default function MakePage() {
  return (
    <>
      <div className="wrap" style={{ paddingBottom: 72 }}>
        <Crumbs items={[{ label: "문구 미리보기", href: "/make" }]} />
        <div style={{ padding: "28px 0 36px" }}>
          <h1>내 문구로 풍선 만들어 보기</h1>
          <p className="lead">풍선 종류를 고르고 문구를 적으면 완성된 모습을 바로 볼 수 있습니다. 마음에 들면 메모를 복사해 같은 상품으로 주문하세요.</p>
        </div>
        <Suspense fallback={<Maker />}><MakerFromQuery /></Suspense>
      </div>
      <section className="section scene"><SectionBg name="phrase" />
        <div className="wrap narrow prose">
          <Sections items={[
            { h: "풍선 문구가 예뻐 보이는 세 가지", list: ["이름은 한 줄을 통째로 비워 가장 크게 적습니다.", "한 줄은 한글 8자 안팎으로 줄입니다. 길면 글자가 작아집니다.", "연한 풍선에는 진한 글자, 진한 풍선에는 흰 글자를 고릅니다."], links: [{ label: "문구 모음에서 고르기", href: "/phrases" }] },
            { h: "직접 만들고 싶다면", p: ["시트지로 글자를 붙이는 방법과 헬륨 없이 꾸미는 방법도 정리해 두었습니다."], links: [{ label: "레터링 풍선 만들기", href: "/guide/lettering-balloon-diy" }, { label: "이벤트 풍선 만들기", href: "/guide/event-balloon" }] },
          ]} />
        </div>
      </section>
      <ContactBand from="make_bottom" />
    </>
  );
}
