import localFont from "next/font/local";
import { Nanum_Pen_Script } from "next/font/google";

/** 사이트 기본 글씨체: 나눔스퀘어라운드 (네이버, OFL 1.1). 같은 폴더의 woff 는 공유 이미지 생성에 쓴다 */
export const round = localFont({
  src: [
    { path: "../fonts/NanumSquareRoundR.woff2", weight: "400" },
    { path: "../fonts/NanumSquareRoundB.woff2", weight: "700" },
    { path: "../fonts/NanumSquareRoundEB.woff2", weight: "800" },
  ],
  variable: "--font-round", display: "swap",
});

/** 문구 모음에 쓰는 손글씨 */
export const pen = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], preload: false, variable: "--font-pen", display: "swap" });
