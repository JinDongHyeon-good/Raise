import Image from "next/image";
import Link from "next/link";
import { getOccasion } from "@/content/occasions";
import { products } from "@/content/products";
import { guides } from "@/content/guides";
import { BANK, BUSINESS, LINKS, SITE_NAME, smsUrl, storeUrl } from "@/lib/site";
import { ChannelIcon, SmsIcon } from "./icons";

export function BusinessInfo() {
  return (
    <dl className="biz">
      <dt>상호명</dt><dd>{BUSINESS.legalName} ({BUSINESS.type})</dd>
      <dt>대표자</dt><dd>{BUSINESS.owner}</dd>
      <dt>고객센터</dt><dd><a href={smsUrl()}>{BUSINESS.phone}</a></dd>
      <dt>사업자등록번호</dt><dd>{BUSINESS.registrationNumber}</dd>
      <dt>사업장 소재지</dt><dd>{BUSINESS.address} (우: {BUSINESS.postalCode})</dd>
      <dt>이메일</dt><dd><a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></dd>
      <dt>계좌번호</dt><dd>{BANK.name} {BANK.number} (예금주 {BANK.holder})</dd>
    </dl>
  );
}

/** 페이지 끝의 낮은 문의 패널. 실제 상품 풍선 셋이 패널 위로 살짝 떠 있다 */
export function ContactBand({ from }: { from: string }) {
  return (
    <section className="contact-band" aria-label="문의와 주문">
      <div className="wrap">
        <div className="contact-panel">
          <div className="contact-balls" aria-hidden="true">
            {["pearl", "gold", "heart"].map((b) => <Image key={b} src={`/img/d-${b}`} alt="" width={480} height={720} sizes="150px" />)}
          </div>
          <div className="contact-text">
            <h2>궁금한 건 문자로 편하게 물어보세요</h2>
            <a className="num" href={smsUrl()}>{BUSINESS.phone}</a>
          </div>
          <div className="contact-btns">
            <a className="btn btn-cream" href={smsUrl()}><SmsIcon size={20} /> 문자 보내기</a>
            <a href={LINKS.kakao} target="_blank" rel="noopener">카카오톡 문의</a>
            <a href={storeUrl(from)} target="_blank" rel="noopener">스토어에서 주문</a>
          </div>
        </div>
      </div>
    </section>
  );
}

const shop = [
  ...products.map((p) => ({ href: `/products/${p.slug}`, label: p.name })),
  { href: "/make", label: "문구 미리보기" },
];
const events = [
  ...["chilsun-palsun", "gender-reveal", "hwangap", "first-birthday", "birthday", "wedding", "flower-girl"].map((s) => getOccasion(s)!).map((o) => ({ href: `/occasions/${o.slug}`, label: `${o.name} 풍선` })),
  { href: "/occasions", label: "행사 전체 보기" },
];
const tips = [
  ...["event-balloon", "helium-duration", "lettering-price", "balloon-arch"].map((s) => guides.find((g) => g.slug === s)!).map((g) => ({ href: `/guide/${g.slug}`, label: g.name })),
  { href: "/phrases", label: "풍선 문구 모음" },
  { href: "/guide", label: "가이드 전체 보기" },
];
const help = [
  { href: "/order", label: "주문·배송" },
  { href: "/seoul", label: "서울 픽업·퀵" },
  { href: "/faq", label: "자주 묻는 질문" },
  { href: "/contact", label: "문의하기" },
  { href: "/about", label: "멜로벌룬 소개" },
  { href: "/privacy", label: "개인정보 안내" },
];
const COLUMNS = [["풍선 상품", shop], ["행사별 풍선", events], ["만들기·보관법", tips], ["이용 안내", help]] as const;
const SNS = [["smartstore", "스마트스토어", storeUrl("footer")], ["instagram", "인스타그램", LINKS.instagram], ["kakao", "카카오톡", LINKS.kakao], ["daangn", "당근", LINKS.daangn]] as const;

export function SiteFooter() {
  return (
    <>
      <footer className="site-footer">
        <div className="wrap">
          <div className="foot-top">
            <Link href="/" className="brand" aria-label={`${SITE_NAME} 홈`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.webp" alt="" width={44} height={38} loading="lazy" />
              {SITE_NAME}
            </Link>
            <ul className="sns">{SNS.map(([icon, label, href]) => <li key={label}><a href={href} target="_blank" rel="noopener"><ChannelIcon name={icon} />{label}</a></li>)}</ul>
          </div>
          <nav className="foot-nav" aria-label="바닥글 메뉴">
            {COLUMNS.map(([title, links]) => (
              <div key={title}>
                <h2>{title}</h2>
                <ul>{links.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
              </div>
            ))}
          </nav>
          <div className="foot-biz">
            <BusinessInfo />
          </div>
        </div>
      </footer>
      <div className="dock">
        <a className="btn btn-line" href={smsUrl()} aria-label={`문자 문의 ${BUSINESS.phone}`}><SmsIcon size={18} /> 문자 문의</a>
        <a className="btn btn-rose" href={storeUrl("mobile_dock")} target="_blank" rel="noopener">스토어에서 주문</a>
      </div>
    </>
  );
}
