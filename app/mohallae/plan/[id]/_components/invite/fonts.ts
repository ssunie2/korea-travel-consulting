import { Hahmlet } from "next/font/google";

/**
 * 초대장 큰 제목 글꼴 — 시안에서 쓰던 한국 명조 Hahmlet (구글 글꼴).
 * 한글 글자는 구글이 잘게 나눠 둔 파일 중 화면에 나온 글자가 든 것만 받는다. 미리 받기(preload)는 하지 않는다.
 */
export const hahmlet = Hahmlet({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-hahmlet",
  display: "swap",
  preload: false,
});
