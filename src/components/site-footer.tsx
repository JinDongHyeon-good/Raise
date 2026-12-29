import Image from "@/components/img";
import Link from "next/link";
import { getOccasion } from "@/content/occasions";
import { products } from "@/content/products";
import { guides } from "@/content/guides";
import { BANK, BUSINESS, LINKS, SITE_NAME, smsUrl, storeUrl } from "@/lib/site";
import { FootMenu } from "./foot-menu";
import { ChannelIcon, SmsIcon } from "./icons";

/** 줄이 바뀔 때 중간에서 끊기지 않는 덩어리 */
const Unit = ({ children }: { children: React.ReactNode }) => <span className="unit">{children}</span>;

const [, CITY, STREET] = BUSINESS.address.match(/^(\S+ \S+) (.+)$/)!;
const BIZ: { title: string; rows: [string, React.ReactNode][] }[] = [
  { title: "사업자 정보", rows: [
    ["상호명", BUSINESS.legalName],
    ["대표자", BUSINESS.owner],
    ["사업자등록번호", BUSINESS.registrationNumber],
    ["사업장 소재지", <><Unit>({BUSINESS.postalCode}) {CITY}</Unit> <Unit>{STREET.replace(/ (?=\S+$)/, "\u00a0")}</Unit></>],
  ] },
  { title: "연락처·입금", rows: [
    ["고객센터", <a key="tel" href={smsUrl()}>{BUSINESS.phone}</a>],
    ["이메일", <a key="mail" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>],
    ["계좌번호", <><Unit>{BANK.name} {BANK.number}</Unit> <Unit>(예금주 {BANK.holder})</Unit></>],
  ] },
];
const Rows = ({ rows }: { rows: [string, React.ReactNode][] }) => <dl className="biz">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;

/** 소개·문의 페이지에 쓰는 사업자 정보 한 묶음 */
export const BusinessInfo = () => <Rows rows={BIZ.flatMap((g) => g.rows)} />;

/** 페이지 끝의 낮은 문의 패널. 실제 상품 풍선 셋이 패널 위로 살짝 떠 있다 */
export function ContactBand({ from }: { from: string }) {
  return (
    <section className="contact-band" aria-label="문의와 주문">
      <div className="wrap">
        <div className="contact-panel">
          <div className="contact-balls" aria-hidden="true">
            {["pearl", "gold", "heart"].map((b) => <Image key={b} src={`/img/d-${b}`} alt="" width={480} height={720} sizes="150px" />)}
          </div>
          <div className="contact-main">
            <h2>무슨 말을 적을지, 같이 고민해 드려요</h2>
            <div className="contact-btns">
              <a className="btn btn-sms" href={smsUrl()}><span className="shine" aria-hidden="true" /><span className="sms-ic"><SmsIcon size={20} /></span> 문자 문의</a>
              <a className="btn" href={LINKS.kakao} target="_blank" rel="noopener"><ChannelIcon name="kakao" /> 카톡 문의</a>
              <a className="btn" href={storeUrl(from)} target="_blank" rel="noopener"><ChannelIcon name="smartstore" /> 스토어에서 주문</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const shop = [
  ...products.map((p) => ({ href: `/products/${p.slug}`, label: p.name })),
  { href: "/products", label: "상품 전체 보기" },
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
const COLUMNS = [{ title: "풍선 상품", links: shop }, { title: "행사별 풍선", links: events }, { title: "만들기·보관법", links: tips }, { title: "이용 안내", links: help }];
const SNS = [["smartstore", "스마트스토어", storeUrl("footer")], ["instagram", "인스타그램", LINKS.instagram], ["kakao", "카카오톡", LINKS.kakao], ["daangn", "당근", LINKS.daangn]] as const;

/** 바닥글: 브랜드·채널, 메뉴, 사업자 정보를 카드 세 장으로 나눈다 */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap foot-cards">
        <div className="foot-card foot-brand">
          <Link href="/" className="brand" aria-label={`${SITE_NAME} 홈`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="" width={44} height={38} loading="lazy" />
            {SITE_NAME}
          </Link>
          <p>하고 싶은 말을 <br />풍선에 적어 드려요</p>
          <div className="foot-sns">
            <ul className="sns">{SNS.map(([icon, label, href]) => <li key={label}><a href={href} target="_blank" rel="noopener"><ChannelIcon name={icon} />{label}</a></li>)}</ul>
            <Image className="foot-bunny" src="/img/t-peek-gold" alt="" width={480} height={598} sizes="112px" />
          </div>
        </div>
        <FootMenu columns={COLUMNS} />
        <div className="foot-card foot-biz">{BIZ.map((g) => <div key={g.title}><h2>{g.title}</h2><Rows rows={g.rows} /></div>)}</div>
      </div>
    </footer>
  );
}
