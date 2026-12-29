import Image from "@/components/img";
import { smsUrl, storeUrl } from "@/lib/site";
import { SmsIcon } from "./icons";

const Pic = ({ src }: { src: string }) => <Image src={`/img/${src}`} alt="" width={480} height={480} sizes="140px" />;
const Balloon = ({ src }: { src: string }) => <Image className="way-ball" src={`/img/${src}`} alt="" width={480} height={906} sizes="180px" />;

/**
 * 주문 방법 두 가지. 위쪽 버튼으로 바꿔 가며 하나씩 크게 본다. 전환은 라디오와 CSS(globals.css .ways)만 써서 스크립트 없이도 되고, 두 내용 모두 HTML 에 들어 있다.
 * 휴대폰 그림은 예시라 화면 읽기 프로그램에서 빼고, 누르면 버튼과 같은 곳으로 간다
 */
export function OrderWays() {
  const store = storeUrl("home_way");
  return (
    <div className="ways">
      <fieldset className="way-tabs">
        <legend className="sr-only">주문 방법 고르기</legend>
        <label><input type="radio" name="way" id="way-sms" defaultChecked />문자로 문의</label>
        <label><input type="radio" name="way" id="way-store" />스토어에서 구매</label>
      </fieldset>
      <article className="way is-sms">
        <div className="way-copy"><h3>고민되면 <br />문자로 물어보세요</h3><p>날짜와 행사만 알려 주셔도 돼요.</p><a className="btn btn-rose" href={smsUrl()}><SmsIcon size={18} /> 문자 보내기</a></div>
        <Balloon src="d-gold" />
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
        <div className="way-copy"><h3>이미 골랐다면 <br />스토어로 오세요</h3><p>문구와 날짜만 적으면 끝나요.</p><a className="btn" href={store} target="_blank" rel="noopener">스토어 가기</a></div>
        <Balloon src="d-pearl" />
        <a className="screen" href={store} target="_blank" rel="noopener" aria-hidden="true" tabIndex={-1}>
          <span className="item"><span className="pic"><Pic src="real-lotto" /></span><span><b>로또풍선</b>화분에 담긴 초록 풍선</span></span>
          {[["문구", "로또 60회차 1등 당첨"], ["쓰실 날짜", "토요일 오전"], ["받는 방법", "전국 택배"]].map(([k, v]) => <span key={k} className="line"><i>{k}</i>{v}</span>)}
          <span className="pay">구매하기</span>
        </a>
      </article>
    </div>
  );
}
