/**
 * 미리보기에서 고를 수 있는 풍선 타입. 스마트스토어에서 파는 상품만 넣는다.
 * no 는 스토어 상품 번호(상품 주소 맨 뒤 숫자)이며, 비워 두면 스토어 첫 화면으로 연결된다.
 * x·y·w 는 풍선 그림(1024×1536)에서 글자가 놓일 가운데 위치와 너비(%).
 */
export type Color = [name: string, hex: string];
export type BalloonType = {
  label: string; short: string; no?: string; slug?: string; occasion?: string; img: string;
  colors?: Color[]; x: number; y: number; w: number; clip?: string; max: number; whiteInk?: boolean; sample: string; note?: string;
};

const SOFT: Color[] = [["화이트", "#ffffff"], ["아이보리", "#fbf1df"], ["쉘핑크", "#f8d3cf"], ["파스텔핑크", "#f7b9c6"], ["파스텔라벤더", "#d3c3ea"], ["미스티블루", "#b3c8d6"], ["파스텔블루", "#b5daf3"]];
const HEART: Color[] = [["파스텔핑크", "#f7b9c6"], ["라이트핑크", "#fbd3da"], ["쉘핑크", "#f3c8bf"], ["마젠타", "#d3327f"], ["아이보리", "#fbf1df"], ["화이트", "#ffffff"], ["실버", "#c9cdd3"], ["블랙", "#3a383d"], ["미스티블루", "#b3c8d6"], ["파스텔블루", "#b5daf3"], ["블루그레이", "#8fa3b5"], ["파스텔라벤더", "#d3c3ea"]];

export const TYPES = {
  macaron: { label: "마카롱풍선", short: "마카롱", no: "13095801597", slug: "macaron-balloon", img: "c-macaron", colors: SOFT, x: 48.9, y: 32.5, w: 62, clip: "inset(0 0 37.4% 0)", max: 20, sample: "사랑하는 지우\n생일 축하해" },
  bubble: { label: "레터링풍선", short: "레터링", no: "13031174615", slug: "lettering-balloon", img: "c-bubble", x: 49.6, y: 22.5, w: 60, max: 18, sample: "우리 하율이\n첫 번째 생일" },
  lotto: { label: "로또풍선", short: "로또", no: "13027199065", slug: "lotto-balloon", img: "c-lotto", x: 50, y: 34.5, w: 48, max: 15, whiteInk: true, sample: "엄마 생신\n축하드려요" },
  gender: { label: "젠더리빌 풍선", short: "젠더리빌", occasion: "gender-reveal", img: "c-gender", x: 49.6, y: 26.6, w: 56, max: 21, whiteInk: true, sample: "Boy\nor Girl?", note: "안에 넣을 색과 구성은 스토어나 문자로 확인해 주세요." },
  set: { label: "마카롱 다발풍선 세트", short: "다발 세트", no: "13438172082", slug: "macaron-set", img: "c-set", x: 26.5, y: 26, w: 32, max: 19, sample: "1st Birthday\n소율이" },
  heart: { label: "젤리하트 풍선", short: "젤리하트", no: "13558615914", slug: "jelly-heart-balloon", img: "c-heart", colors: HEART, x: 50, y: 25, w: 56, clip: "inset(0 0 46.6% 0)", max: 19, sample: "결혼\n축하해" },
} satisfies Record<string, BalloonType>;
export type TypeKey = keyof typeof TYPES;
export const typeKeys = Object.keys(TYPES) as TypeKey[];
export const getType = (k: TypeKey): BalloonType => TYPES[k];
export const isType = (k: string | null): k is TypeKey => !!k && k in TYPES;

/**
 * 스토어 상세페이지에서 고를 수 있는 글씨체. 확인된 글씨체만 넣는다.
 * 비어 있는 동안에는 미리보기에 글씨체 선택이 나타나지 않는다.
 * 예: { label: "스토어에 적힌 이름", css: "var(--font-xxx)", scale: 1 }
 */
export const FONTS: { label: string; css: string; scale: number }[] = [];

export const INKS: Color[] = [["블랙", "#1d1a22"], ["화이트", "#ffffff"], ["핑크", "#d8587a"]];
