import { Jua, Nanum_Pen_Script } from "next/font/google";

/** 제목용: 풍선처럼 둥글고 또렷한 글꼴 */
export const display = Jua({ weight: "400", subsets: ["latin"], preload: false, variable: "--font-display", display: "swap" });
/** 풍선 위 손글씨 */
export const pen = Nanum_Pen_Script({ weight: "400", subsets: ["latin"], preload: false, variable: "--font-pen", display: "swap" });
