"use client";

import Image from "@/components/img";
import { BUSINESS, smsUrl } from "@/lib/site";
import { copyText } from "@/lib/toast";
import { SmsIcon } from "./icons";

const EVENTS = [
  { name: "칠순·환갑", line: "성함을 크게 적어서", cut: "b-chilsun" },
  { name: "젠더리빌", line: "아들일까요? 딸일까요?", cut: "b-gender-baby" },
  { name: "돌잔치", line: "이름을 넣은 포토존", cut: "b-soyul" },
  { name: "결혼식·화동", line: "두 사람의 이름과 날짜", cut: "b-liz" },
  { name: "개업·오픈", line: "화환 대신 남는 인사", cut: "o-opening" },
  { name: "회사·퇴임식", line: "고생하신 분께 한마디", cut: "o-retirement" },
  { name: "생일파티", line: "케이크 옆에 이름 하나", cut: "o-birthday" },
  { name: "백일", line: "집에서 차리는 백일상", cut: "b-eden" },
  { name: "프로포즈", line: "떨리는 말은 풍선이", cut: "o-proposal" },
  { name: "졸업·입학", line: "교문 앞에서 돋보이게", cut: "o-graduation" },
  { name: "어린이날·유치원", line: "아이 손에 하나씩", cut: "o-kids" },
  { name: "반려동물 생일", line: "우리 막내도 주인공", cut: "o-pet" },
];
/** 두 줄로 놓았을 때 위아래 색이 겹치지 않게 둘째 줄은 한 칸 밀어 쓴다 */
const TINTS = ["#faf4e8", "#fae9e7", "#fbf0e7"];
const tint = (i: number) => TINTS[(i + Math.floor(i / 6)) % 3];

/** 문자에 미리 적어 두는 내용. 손님은 빈칸만 채우면 된다 */
const message = (event?: string) => `[${event ? `${event} 풍선` : "행사풍선"}] 문의드려요.\n${event ? "" : "행사: \n"}날짜: \n개수: \n받을 곳: `;

/** 컴퓨터에서는 문자 앱이 없을 수 있어 내용을 복사하고 번호를 알려 준다 */
const onAsk = (event?: string) => () => {
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) copyText(message(event), `문의 내용을 복사했어요. ${BUSINESS.phone}로 문자 주세요`);
};

/** 행사별 문의. 카드를 누르면 그 행사가 적힌 문자 창이 열린다. 휴대폰에서는 옆으로 넘긴다 */
export function EventInquiry() {
  return (
    <>
      <div className="head event-head"><div><h2>어떤 행사를 준비하고 계세요?</h2><p>누르면 행사풍선 문의 문자가 바로 열려요.</p></div></div>
      <ul className="events">
        {EVENTS.map((e, i) => (
          <li key={e.name}>
            <a href={smsUrl(message(e.name))} onClick={onAsk(e.name)} style={{ background: tint(i) }}>
              <span className="shot"><Image src={`/img/${e.cut}`} alt="" width={480} height={720} sizes="200px" /></span>
              <b>{e.name}</b>
              <span className="line">{e.line}</span>
              <span className="ask">문자로 문의</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="event-foot">
        <p>찾는 행사가 없어도 괜찮아요.</p>
        <a className="btn" href={smsUrl(message())} onClick={onAsk()}><SmsIcon size={20} /> 다른 행사 문의하기</a>
      </div>
    </>
  );
}
