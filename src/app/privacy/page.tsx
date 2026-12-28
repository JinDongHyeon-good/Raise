import { Crumbs, Sections } from "@/components/ui";
import { pageMeta } from "@/lib/seo";
import { BUSINESS } from "@/lib/site";

export const metadata = pageMeta({ title: "개인정보 안내", description: "멜로벌룬 홍보 사이트의 개인정보 처리 안내입니다. 이 사이트는 회원가입과 결제 기능이 없으며, 입력한 문구를 서버에 저장하지 않습니다.", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <div className="wrap narrow" style={{ paddingBottom: 80 }}>
      <Crumbs items={[{ label: "개인정보 안내", href: "/privacy" }]} />
      <h1 style={{ margin: "28px 0 40px" }}>개인정보 안내</h1>
      <div className="prose">
        <Sections items={[
          { h: "이 사이트가 저장하는 정보", p: ["이 사이트에는 회원가입, 결제, 문의 접수 양식이 없습니다. 문구 미리보기에 적은 내용은 방문자의 브라우저에서 그림을 그리는 데 쓰입니다. 문구를 눌러 미리보기로 이동하면 주소에 문구가 포함되므로 접속 기록에 남을 수 있습니다. 연락처 같은 개인정보는 적지 말아 주세요."] },
          { h: "접속 기록", p: ["사이트를 운영하는 서버에는 접속 시간, IP 주소, 브라우저 종류 같은 기본 기록이 보안과 장애 확인을 위해 남을 수 있습니다."] },
          { h: "외부 서비스", p: ["주문과 결제는 네이버 스마트스토어나 계좌이체, 상담은 문자, 전화, 카카오톡, 네이버 톡톡에서 진행됩니다. 그곳에서 입력한 정보는 각 서비스의 개인정보 처리방침에 따라 관리됩니다. 스토어로 가는 링크에는 어느 화면에서 이동했는지 알 수 있는 값이 붙으며, 개인을 식별하는 정보는 들어 있지 않습니다."] },
          { h: "문의", p: [`개인정보에 관한 문의는 ${BUSINESS.phone} 또는 ${BUSINESS.email}로 연락해 주세요. 담당자: ${BUSINESS.owner}`] },
        ]} />
        <p className="small">시행일: 2026년 12월 27일</p>
      </div>
    </div>
  );
}
