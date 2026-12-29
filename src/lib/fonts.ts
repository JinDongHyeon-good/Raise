import localFont from "next/font/local";
import { Nanum_Pen_Script } from "next/font/google";

/**
 * 사이트 기본 글씨체: 나눔스퀘어라운드 (네이버, OFL 1.1). 같은 폴더의 woff 는 공유 이미지 생성에 쓴다.
 * 첫 화면에서 글씨체가 뒤늦게 바뀌지 않게, 실제로 쓰는 글자만 담은 -core(scripts/subset-fonts.py)를 먼저 받는다.
 */
export const round = localFont({
  src: [
    { path: "../fonts/NanumSquareRoundR-core.woff2", weight: "400" },
    { path: "../fonts/NanumSquareRoundB-core.woff2", weight: "700" },
    { path: "../fonts/NanumSquareRoundEB-core.woff2", weight: "800" },
  ],
  variable: "--font-round", display: "swap", adjustFontFallback: false,
});

/** -core 에 없는 글자(새로 쓴 문구 등)가 나왔을 때만 내려받는 원본 */
export const roundAll = localFont({
  src: [
    { path: "../fonts/NanumSquareRoundR.woff2", weight: "400" },
    { path: "../fonts/NanumSquareRoundB.woff2", weight: "700" },
    { path: "../fonts/NanumSquareRoundEB.woff2", weight: "800" },
  ],
  variable: "--font-round-all", display: "swap", preload: false, adjustFontFallback: false,
  // 이모지나 한자 때문에 받지 않도록 한글과 기본 문자로 한정한다
  declarations: [{ prop: "unicode-range", value: "U+20-7E, U+A0-FF, U+3131-318E, U+AC00-D7A3" }],
});

/** 문구 모음에 쓰는 손글씨. 이것도 쓰는 글자만 담은 파일이 먼저다 */
export const pen = localFont({ src: "../fonts/NanumPen-core.woff2", variable: "--font-pen", display: "block", adjustFontFallback: false });
export const penAll = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], preload: false, variable: "--font-pen-all", display: "swap", adjustFontFallback: false });
