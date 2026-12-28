import Image from "next/image";
import { smsUrl, storeUrl } from "@/lib/site";
import { SmsIcon } from "./icons";

const Pic = ({ src }: { src: string }) => <Image src={`/img/${src}`} alt="" width={480} height={480} sizes="140px" />;

/** 주문 방법 두 가지를 문자 대화와 주문서 모습으로 보여 준다. 화면 그림은 예시라 화면 읽기 프로그램에서 빼고, 누르면 버튼과 같은 곳으로 간다 */
export function OrderWays() {
  const store = storeUrl("home_way");
  return (
    <div className="ways">
      <article className="way">
        <header><h3>문자로 문의하기</h3><p>날짜가 가깝거나 고민될 때</p><a className="btn btn-rose" href={smsUrl()}><SmsIcon size={18} /> 문자 보내기</a></header>
        <a className="screen" href={smsUrl()} aria-hidden="true" tabIndex={-1}>
          <span className="who"><Image src="/logo.webp" alt="" width={32} height={28} unoptimized />멜로벌룬</span>
          <span className="talk">
            <span className="me">토요일이 아버지 칠순이에요.</span>
            <span>축하드려요! 이런 풍선은 어떠세요?</span>
            <span className="pic"><Pic src="real-chilsun" /></span>
            <span className="me">예뻐요. 성함도 넣어 주세요!</span>
          </span>
        </a>
      </article>
      <article className="way is-store">
        <header><h3>스토어에서 구매하기</h3><p>고른 풍선을 바로 주문할 때</p><a className="btn btn-ink" href={store} target="_blank" rel="noopener">스토어 가기</a></header>
        <a className="screen" href={store} target="_blank" rel="noopener" aria-hidden="true" tabIndex={-1}>
          <span className="item"><span className="pic"><Pic src="real-lotto" /></span><span><b>로또풍선</b>화분에 담긴 초록 풍선</span></span>
          {[["문구", "로또 60회차 1등 당첨"], ["쓰실 날짜", "토요일 오전"], ["받는 방법", "전국 택배"]].map(([k, v]) => <span key={k} className="line"><i>{k}</i>{v}</span>)}
          <span className="pay">구매하기</span>
        </a>
      </article>
    </div>
  );
}
