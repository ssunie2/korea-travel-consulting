import type { Lang, Pair } from "../../../../content";

/**
 * 공유 초대장 5종 (써니 2026-11-24 확정 — 시안 아티팩트 '공유 초대장 시안'의 1 · 3 · 7 · 8 · 9번).
 *
 * 무료 초안을 만든 사람이 '초대장으로 보내기'에서 하나를 고르고 이름을 적으면,
 * 초안 주소 뒤에 `?inv=<이름표>&from=<보낸 사람>` 이 붙는다. 받은 사람은 그 초대장을 먼저 열고 초안으로 넘어간다.
 * DB 는 건드리지 않는다 — 고른 초대장과 이름은 링크 주소에만 담긴다.
 *
 * 이름표(bojagi 등)는 주소에 들어가는 값이라 한 번 보낸 뒤에는 바꾸지 않는다. 이미 보낸 링크가 깨진다.
 */
export const DESIGNS = ["bojagi", "door", "lantern", "najeon", "magpie"] as const;
export type Design = (typeof DESIGNS)[number];

export function designFrom(value: string | string[] | undefined): Design | null {
  return typeof value === "string" && (DESIGNS as readonly string[]).includes(value) ? (value as Design) : null;
}

/** 보낸 사람 이름. 주소에서 오는 값이라 다듬어서 쓴다 — 앞뒤 빈칸 지우고 12자까지, 줄바꿈 없이 */
export const NAME_MAX = 12;
export function nameFrom(value: string | string[] | undefined): string | null {
  if (typeof value !== "string") return null;
  const name = [...value.replace(/\s+/g, " ").trim()].slice(0, NAME_MAX).join("");
  return name || null;
}

/** 시안에서 쓰던 무대 이름 (CSS 가 이 이름으로 꾸민다) */
export const STAGE_CLASS: Record<Design, string> = {
  bojagi: "s1",
  door: "s3",
  lantern: "s7",
  najeon: "s8",
  magpie: "s9",
};

/** 화면을 누른 뒤 단계(ms). 단계마다 st1, st2 … 가 붙고, 네 번째 단계에 글이 나타난다(reveal) */
export const STEPS: Record<Design, number[]> = {
  bojagi: [0, 650, 1400, 1950],
  door: [0, 450, 1400, 2150],
  lantern: [0, 900, 1800, 1950],
  najeon: [0, 450, 1350, 1900],
  magpie: [0, 1700, 2600, 2900],
};
export const REVEAL_STEP = 3;

/** 폰 무대 바깥(받는 사람 화면의 남는 자리) 색 — 무대 바탕과 이어지게 */
export const EDGE: Record<Design, string> = {
  bojagi: "#03202a",
  door: "#061a24",
  lantern: "#0a2433",
  najeon: "#0d0605",
  magpie: "#f3ead8",
};

export const designName: Record<Design, Pair<string>> = {
  bojagi: { ko: "비단 보자기", en: "Silk bojagi" },
  door: { ko: "미닫이문", en: "Sliding doors" },
  lantern: { ko: "청사초롱 골목", en: "Lantern alley" },
  najeon: { ko: "나전 자개함", en: "Lacquer box" },
  magpie: { ko: "까치 소식", en: "Magpie’s news" },
};

/**
 * 초대장 위의 안내 두 줄 (시안 글 그대로). 보낸 사람 이름이 있으면 넣고, 없으면 이름 없이 쓴다.
 * 한국어는 '님이'로 쓴다 — 이름 끝 받침에 따라 '가/이'가 갈리는 것을 피하려고.
 */
export function hintFor(design: Design, lang: Lang, from: string | null): { a?: string; b: string } {
  const ko = lang === "ko";
  switch (design) {
    case "bojagi":
      return {
        a: ko ? (from ? `${from}님이 보낸 여행 보자기` : "여행 보자기가 도착했어요") : from ? `A travel bundle from ${from}` : "A travel bundle for you",
        b: ko ? "화면을 눌러 풀어 보세요" : "Tap the screen to untie it",
      };
    case "door":
      return { b: ko ? "화면을 눌러 열어 보세요" : "Tap the screen to open" };
    case "lantern":
      return {
        a: ko ? (from ? `${from}님이 초롱을 걸어 두었어요` : "누군가 초롱을 걸어 두었어요") : from ? `${from} hung a lantern for you` : "Someone hung a lantern for you",
        b: ko ? "화면을 눌러서 불을 밝혀 보세요" : "Tap the screen to light it",
      };
    case "najeon":
      return {
        a: ko ? (from ? `${from}님이 자개함을 보냈어요` : "자개함이 도착했어요") : from ? `${from} sent you a lacquer box` : "A lacquer box for you",
        b: ko ? "화면을 눌러서 열어 보세요" : "Tap the screen to open",
      };
    case "magpie":
      return {
        a: ko ? "까치가 울면 반가운 소식이 와요" : "In Korea, a magpie’s call brings good news",
        b: ko ? "화면을 눌러서 까치를 불러 보세요" : "Tap the screen to call the magpie",
      };
  }
}

/** 화면 전체 단추를 낭독기가 읽는 이름 */
export const openLabel: Record<Design, Pair<string>> = {
  bojagi: { ko: "보자기 풀기", en: "Untie the bundle" },
  door: { ko: "문 열기", en: "Open the doors" },
  lantern: { ko: "초롱 밝히기", en: "Light the lantern" },
  najeon: { ko: "자개함 열기", en: "Open the box" },
  magpie: { ko: "까치 부르기", en: "Call the magpie" },
};

/** 열린 초대장 카드에 들어가는 내용 — 초안에서 서버가 만들어 넘긴다 (page.tsx) */
export type InviteCard = {
  /** "From. 민지" 또는 이름이 없을 때의 한 줄 */
  fromLine: string;
  /** "서울에서 3일,\n같이 갈래?" — \n 에서 줄을 나눈다 */
  head: string;
  title: string;
  meta: string;
  days: { label: string; text: string }[];
  /** 미닫이문 현판 — "서울 3일" */
  plaque: string;
};

export const inviteCopy = {
  cta: { ko: "초안 펼쳐 보기", en: "Open the draft" },
  made: { ko: "모할래가 만든 여행 초안", en: "A travel draft made by mohallae" },
  skip: { ko: "초안 바로 보기", en: "Skip to the draft" },
  dialog: { ko: "여행 초안 초대장", en: "Trip draft invitation" },
};
