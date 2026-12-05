import type { Pair } from "../../../content";

/**
 * 유료 전체 일정 화면(/mohallae/plan/[id]/full)에 나가는 글.
 *
 * **옛 전체 일정 화면(app/plan/[id]/full/page.tsx)의 이름표를 그대로 옮겼다.** 바뀐 것은 모양뿐이다.
 * 팁의 '피하실 것'·'여기 사는 사람이라면…' 은 무료 초안 화면의 LocalTip 글(copy.ts)을 같이 쓴다 — 같은 팁 모양이라서.
 * 규칙 3장(법적 경계): 알려주기만 하고 예약은 손님이 한다. '미리 예약하세요'는 손님이 할 일을 알려 주는 말이다.
 */
export const fullCopy = {
  money: { ko: "비용 분해", en: "Your money" },
  total: { ko: "총액", en: "Total" },
  stay: { ko: "숙소", en: "Stay" },
  food: { ko: "식사", en: "Food" },
  transport: { ko: "교통", en: "Transport" },
  activities: { ko: "체험·입장", en: "Activities" },
  valueMoves: { ko: "같은 돈으로 더 나은 여행", en: "Same money, better trip" },
  bookAhead: { ko: "미리 예약하세요", en: "Book ahead" },
  photo: { ko: "사진", en: "Photo" },
  whereStay: { ko: "묵을 곳", en: "Where to stay" },
  whereEat: { ko: "먹을 곳", en: "Where to eat" },
  cafes: { ko: "카페", en: "Cafes" },
  wear: { ko: "입을 것", en: "What to wear" },
  pack: { ko: "챙길 것", en: "Pack this" },
  // 낭독기용 — 정거장 위 작은 줄이 무엇인지
  howLong: { ko: "머무는 시간", en: "Time there" },
  cost: { ko: "드는 돈", en: "Cost" },
  keepLink: {
    ko: "이 링크를 보관하세요 — 전체 일정은 여기 그대로 있습니다",
    en: "Keep this link — your full plan stays here",
  },
} satisfies Record<string, Pair<string>>;
