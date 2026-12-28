/** 멜로벌룬 사이트 공통 정보. 연락처·사업자 정보·외부 링크는 이 파일에서만 고친다. */

export const SITE_NAME = "멜로벌룬";
export const SITE_NAME_EN = "MeloBalloon";

export const SITE_DESCRIPTION =
  "멜로벌룬은 이름과 문구를 적어 드리는 레터링 헬륨풍선 주문 제작 스토어입니다. 칠순풍선, 젠더리빌 풍선, 로또풍선, 돌풍선, 화동풍선, 웨딩풍선 같은 이벤트풍선을 전국 택배와 서울 중랑구 픽업으로 받아 보세요.";

export function getSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "https://jjindong.com";
  return (raw.includes("://") ? raw : `https://${raw}`).replace(/\/$/, "");
}

export const absoluteUrl = (path: string) => new URL(path, `${getSiteUrl()}/`).toString();

/** 검색엔진 소유 확인 (환경변수가 있으면 그 값을 쓴다) */
export const NAVER_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION?.trim() || "b1209f6fe4de5f489ce57257ffc18b47212a85fc";
export const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || "MOTEsOBFqjbMfveUc0xSQI5UX2G9einmw_7ZEs0j544";

export const BUSINESS = {
  legalName: "멜로벌룬(MeloBalloon)",
  type: "간이 사업자",
  owner: "김민기",
  registrationNumber: "521-42-01374",
  phone: "010-3849-4814",
  phoneIntl: "+82-10-3849-4814",
  email: "luvely_k@naver.com",
  address: "서울특별시 중랑구 봉우재로41길 12 (명가) 303호",
  postalCode: "02153",
  hours: "매일 10:00~19:00",
  visit: "매장 방문은 픽업하실 때만 가능합니다.",
  geo: { lat: 37.59404, lng: 127.08963 },
} as const;

/** 계좌이체 안내에 쓰는 사업자 계좌 */
export const BANK = { name: "신한은행", number: "110619395517", holder: SITE_NAME } as const;

const STORE_URL = "https://smartstore.naver.com/meloballoon";

/** 누르면 문자 창이 열린다. 문의는 문자를 가장 먼저 안내한다. */
export const smsUrl = (body?: string) => `sms:${BUSINESS.phone.replaceAll("-", "")}${body ? `?&body=${encodeURIComponent(body)}` : ""}`;
export const SMS_GUIDE = `문의는 ${BUSINESS.phone}로 문자 주시는 게 가장 편해요.`;

export const LINKS = {
  kakao: "https://pf.kakao.com/_Tyvxon",
  talktalk: "https://talk.naver.com/ct/wun11gb",
  instagram: "https://www.instagram.com/meloballoon_official/",
  daangn:
    "https://www.daangn.com/kr/local-profile/%EB%A9%9C%EB%A1%9C%EB%B2%8C%EB%A3%AC-hywozjftyk1j/",
  map: `https://map.kakao.com/link/map/${encodeURIComponent(SITE_NAME)},${BUSINESS.geo.lat},${BUSINESS.geo.lng}`,
} as const;

/**
 * 스마트스토어 링크. nt_* 값이 붙어 있어 스마트스토어 통계(사용자정의채널)에서
 * 이 사이트의 어느 화면(from)이 유입과 주문을 만들었는지 볼 수 있다.
 */
export function storeUrl(from: string, productNo?: string) {
  const base = productNo ? `${STORE_URL}/products/${productNo}` : STORE_URL;
  const q = new URLSearchParams({ nt_source: "meloballoon_web", nt_medium: "referral", nt_detail: from });
  return `${base}?${q}`;
}

/** 구조화 데이터용 (추적값 없는 주소) */
export const plainStoreUrl = (productNo?: string) => (productNo ? `${STORE_URL}/products/${productNo}` : STORE_URL);

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
