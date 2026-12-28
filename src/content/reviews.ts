import { LINKS } from "@/lib/site";

/**
 * 받아 본 분들의 이야기. 실제로 확인한 것만 넣고, 무엇인지(고객 영상·주문 이야기) from 에 그대로 적는다.
 */
export type Story = {
  from: string;
  title: string;
  text: string;
  /** 출처. 화면에는 보이지 않고 확인용으로 남긴다 */
  url: string;
  photo?: { src: string; alt: string };
  video?: string;
};
const post = (id: string) => `${LINKS.instagram}p/${id}/`;

export const STORIES: Story[] = [
  { from: "인스타그램 주문 이야기", photo: { src: "real-chilsun", alt: "축 칠순 문구를 세로로 적은 샴페인색 레터링풍선" }, title: "은은한 샴페인색 칠순", text: "24인치 버블풍선에 축 칠순을 세로로 적어 차분하게 만들었습니다.", url: post("DWitRtRD7Pu") },
  { from: "인스타그램 고객 영상", video: "yangmal", title: "한 달째 떠 있는 젤리하트", text: "구매한 지 한 달 된 풍선이 아직도 집을 떠다닌다며 보내 주신 영상입니다.", url: post("DXHBxWbj2JE") },
  { from: "인스타그램 주문 이야기", photo: { src: "real-yangmal", alt: "숫자풍선과 HBD 풍선으로 꾸민 강아지 양말이의 생일" }, title: "양말이네의 두 번째 주문", text: "강아지 양말이 생일에 이어 할아버지 생신에도 다시 찾아 주셨습니다.", url: post("DWkrnacDxC0") },
  { from: "인스타그램 주문 이야기", photo: { src: "real-pastel", alt: "부모님 생신 문구를 적은 파스텔 레터링풍선" }, title: "생신이 비슷한 시부모님께", text: "두 분을 함께 축하하려고 파스텔색 버블풍선에 꽃 스티커를 더했습니다.", url: post("DWlnspCj8Xu") },
  { from: "인스타그램 영상", video: "twins", title: "쌍둥이 자매의 첫돌", text: "두 아이 이름과 날짜를 함께 적고 미니 리본을 더한 버블풍선입니다.", url: post("DWge1OAD5a5") },
  { from: "인스타그램 주문 이야기", photo: { src: "real-heart", alt: "We're getting Married 문구를 적은 핑크 젤리하트" }, title: "결혼을 알리는 핑크 하트", text: "광택 없는 핑크 젤리하트에 결혼 소식을 적어 보내 드렸습니다.", url: post("DXLqyHID082") },
  { from: "인스타그램 영상", video: "cake", title: "내 남편, 내 아빠의 생일", text: "케이크 그림과 짧은 인사를 담은 24인치 마카롱풍선입니다.", url: post("DVIjA3Uj3bg") },
  { from: "인스타그램 주문 이야기", photo: { src: "real-soyul", alt: "1st Birthday 문구를 적은 풍선과 분홍 다발풍선 세트" }, title: "딸 생일에 많이 찾는 세트", text: "24인치 마카롱풍선과 하트, 땡땡이 다발풍선을 묶은 구성입니다.", url: post("DXeKd2aj1nz") },
];

