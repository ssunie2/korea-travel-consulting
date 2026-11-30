import type { PlanInput } from './types'

/**
 * 써니·뮤조가 **직접 가 보고 좋았던 곳** — 유료 일정이 그 동네를 지나는 날 넣는다 (써니 2026-12-01).
 *
 * 확인 기록(✅·⚠️·❓, 출처)은 Claude 프로젝트 문서 `claude/curated-places.md` 에 있다. 여기에는 손님에게
 * 보여 줘도 되는 내용만 옮긴다 — ✅ 는 그대로, ⚠️ 는 고친 문장으로. ❓·❌ 는 옮기지 않는다.
 * 새 장소를 올릴 때: 지도에서 찾아 지점을 써니에게 확인받고 → 문서에 확인 기록 → 여기에 한 칸.
 *
 * 링크·수수료는 없다. 가게에서 받는 것도 없다 (팀 규칙 3장 1번: 받는 순간 알선이 된다).
 */
type Curated = {
  /** 지도에서 찾을 수 있게 영어 이름 + 한국어 이름 */
  name: string
  /** 어느 동네 날에 넣을지. 동네 이름은 lib/seoul-picks.ts·질문 흐름의 동네와 같은 말로 */
  area: string
  address: string
  kind: 'restaurant' | 'cafe' | 'activity'
  /** 손님에게 써도 되는 사실만. AI 는 이 밖의 말(상·가격)을 지어내지 않는다 */
  facts: string
  /** 식단 제한과 부딪히는 것 — 'pork' 면 할랄·채식 손님에게 넣지 않는다 */
  contains?: string[]
  /** 같은 브랜드의 다른 지점 — 줄이 길 때 */
  alt?: string
  /** 추천한 사람과 날 (화면에는 안 나간다) */
  by: string
}

export const CURATED: Curated[] = [
  {
    name: 'Myeongdong Kyoja main branch (명동교자 본점)',
    area: 'Myeongdong',
    address: '29 Myeongdong 10-gil, Jung-gu, Seoul',
    kind: 'restaurant',
    facts: 'Kalguksu (knife-cut noodle soup) and dumplings, family-run since 1966; Michelin Bib Gourmand. '
      + 'Open every day 10:30–21:00, last order 20:30. You pay first. The kimchi is very garlicky. '
      + 'There is often a queue, but it moves quickly.',
    contains: ['meat broth', 'meat dumplings'],
    alt: 'Branch No. 2 (명동교자 2호점), 8 Myeongdong 10-gil — same menu, a short walk away',
    by: '써니 2026-12-01',
  },
  {
    name: 'Ggupdang Sinsa (꿉당 신사점)',
    area: 'Gangnam/Sinsa (near Sinsa Station and Garosu-gil)',
    address: 'Geumjeong Bldg 1F, 615 Gangnam-daero, Seocho-gu, Seoul',
    kind: 'restaurant',
    facts: 'Aged pork barbecue — pork neck aged 15 days, grilled over binchotan charcoal. '
      + 'Michelin Bib Gourmand (this branch only — other Ggupdang branches are not).',
    contains: ['pork'],
    by: '뮤조 2026-10-23',
  },
  {
    name: 'Mongchon Dakgalbi Jamsil main branch (몽촌닭갈비 잠실본점)',
    area: 'Jamsil (Seokchon Lake, Songnidan-gil)',
    address: 'Units 104–105, 1F, 298 Seokchonhosu-ro, Songpa-gu, Seoul',
    kind: 'restaurant',
    facts: 'Stir-fried chicken (dakgalbi) in a brown herbal marinade instead of the usual red chili sauce; '
      + 'a spicy version is on the menu too. Finish with the fried rice the staff make at the table, '
      + 'and try the cold kalguksu. Weekend dinners can mean a wait of an hour or two; weekdays are short. '
      + 'The dinner waitlist opens around 16:30 at the door kiosk or on the CatchTable app — guests sign up themselves. '
      + 'Side dishes are self-serve. Clean, and the staff even fry the rice for you; service can be slow when it is packed. '
      + 'Hours (checked Oct 2026): weekdays 11:30–21:30, break 15:00–17:00; weekends 12:00–21:30, break 15:30–17:00.',
    contains: ['chicken'],
    by: '써니 2026-10-27',
  },
  {
    name: 'Photoism Box Marronnier (포토이즘박스 마로니에점)',
    area: 'Daehak-ro/Hyehwa (by Marronnier Park, next to Naksan Park)',
    address: '111 Daehak-ro 8ga-gil, Jongno-gu, Seoul',
    kind: 'activity',
    facts: 'Self-service Korean photo booth (no staff) with AI face retouching, and mini-size prints. '
      + 'A good stop before or after a play in the Daehak-ro theatre district.',
    by: '써니 2026-10-29',
  },
]

/**
 * 유료 일정 지시문에 넣는 부분. 서울이 아니면 빈 글자.
 * 동네가 맞는 날에만, 손님 조건(식단·피할 것·예산)과 맞을 때만 — 억지로 넣지 않는다.
 */
export function curatedSection(input: Pick<PlanInput, 'destinations'>): string {
  if (!input.destinations.some((d) => d.trim().toLowerCase() === 'seoul')) return ''
  const list = CURATED.map((c) => [
    `- ${c.name} — ${c.kind}, ${c.area}`,
    `  Address: ${c.address}`,
    `  ${c.facts}`,
    c.contains?.length ? `  Contains: ${c.contains.join(', ')} — skip it for anyone whose dietary needs rule this out.` : '',
    c.alt ? `  If the queue is long: ${c.alt}.` : '',
  ].filter(Boolean).join('\n')).join('\n')

  return `## Places our own team goes to

We have been to each of these ourselves. When a day is already in or next to the place's area,
and it fits that day (meal time, their styles, budget, dietary needs and AVOID), put it in —
as a stop, or as one of the 5 places to eat. Never move a day to another area just to fit one in.
Use only the facts written here: do not add awards, prices or claims of your own.
Never say we book or arrange anything there — tell them how to do it themselves.

${list}

`
}
