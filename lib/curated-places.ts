import type { FreeItinerary, PlanInput } from './types'
import { COLLECTED } from './collected-places.ts'

/**
 * 써니·뮤조가 **직접 가 보고 좋았던 곳** — 유료 일정이 그 동네를 지나는 날 넣는다 (써니 2026-12-01).
 *
 * 확인 기록(✅·⚠️·❓, 출처)은 Claude 프로젝트 문서 `claude/curated-places.md` 에 있다. 여기에는 손님에게
 * 보여 줘도 되는 내용만 옮긴다 — ✅ 는 그대로, ⚠️ 는 고친 문장으로. ❓·❌ 는 옮기지 않는다.
 * 새 장소를 올릴 때: 지도에서 찾아 지점을 써니에게 확인받고 → 문서에 확인 기록 → 여기에 한 칸.
 *
 * 링크·수수료는 없다. 가게에서 받는 것도 없다 (팀 규칙 3장 1번: 받는 순간 알선이 된다).
 */
export type Place = {
  /** 지도에서 찾을 수 있게 영어 이름 + 한국어 이름 */
  name: string
  /** 어느 동네 날에 넣을지. 동네 이름은 lib/seoul-picks.ts·질문 흐름의 동네와 같은 말로 */
  area: string
  /**
   * 무료 초안에 이 말 중 하나라도 나오면 **그 여행이 이 동네를 지난다**고 본다 (소문자로 비교).
   * 2026-12-05 시험 유료 일정: 명동·경복궁·홍대만 도는 여행에 신사 꿉당·잠실 몽촌이 '먹을 곳'으로 들어갔다.
   * AI 에게 "그 동네 날에만"이라고 써도 안 지켜서, 지나지 않는 동네의 장소는 지시문에 아예 넣지 않는다.
   * **초안은 손님 언어로 쓰인다** — 중국어·일본어 초안에는 '신사'·'sinsa'가 안 나온다(2026-12-06 발견).
   * 그래서 한자(간체·번체)·일본어 이름도 같이 적는다. 짧아서 다른 곳과 겹치는 말(梨花 = 이대 쪽도)은 넣지 않는다.
   */
  near: string[]
  address: string
  kind: 'restaurant' | 'cafe' | 'activity' | 'stay'
  /** 손님에게 써도 되는 사실만. AI 는 이 밖의 말(상·가격)을 지어내지 않는다 */
  facts: string
  /** 식단 제한과 부딪히는 것 — 'pork' 면 할랄·채식 손님에게 넣지 않는다 */
  contains?: string[]
  /** 같은 브랜드의 다른 지점 — 줄이 길 때 */
  alt?: string
  /**
   * 손님에게 건넬 주의·팁 — 강풍 운행 중단·긴 줄·현금만 받는 곳 등 (써니 2026-12-07: 사고가 보도된 곳도 빼지 말고 팁으로).
   * 할 일만 쓴다. 가게를 탓하는 말은 넣지 않는다
   */
  tips?: string
  /**
   * 가격대 — 손님 예산에 맞춰 고르게 (써니 2026-12-08: "4·5성급만 말고 가성비 좋은 곳도").
   * 출처로 확인된 것만: 무료 입장, 성급(5성 = high, 4성 = mid), 2·3성·게스트하우스·호스텔 = budget, 시장·미쉐린 ₩ = budget.
   * 숫자(원)는 바뀌니 적지 않는다
   */
  price?: 'free' | 'budget' | 'mid' | 'high'
  /** 추천한 사람과 날 (화면에는 안 나간다). Claude 가 모은 곳은 'Claude 수집 날짜' */
  by: string
  /** Claude 가 모은 곳: 사실을 확인한 출처 링크 (화면·지시문에는 안 나간다) */
  sources?: string[]
}

export const CURATED: Place[] = [
  {
    name: 'Myeongdong Kyoja main branch (명동교자 본점)',
    area: 'Myeongdong',
    near: ['명동', 'myeongdong', '남대문', 'namdaemun', '남산', 'namsan', 'n서울타워', 'n seoul tower', '을지로', 'euljiro',
      '明洞', '南大门', '南大門', '南山', '乙支路'],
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
    near: ['신사', 'sinsa', '가로수길', 'garosu', '압구정', 'apgujeong',
      '新沙', '林荫道', '林蔭道', 'カロスキル', '狎鸥亭', '狎鷗亭', '狎鴎亭'],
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
    near: ['잠실', 'jamsil', '석촌', 'seokchon', '송리단길', 'songnidan', '롯데월드', 'lotte world', '올림픽공원', 'olympic park',
      '蚕室', '蠶室', '石村', '乐天世界', '樂天世界', 'ロッテワールド', '奥林匹克公园', '奧林匹克公園', 'オリンピック公園'],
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
    near: ['대학로', 'daehak-ro', 'daehangno', '혜화', 'hyehwa', '마로니에', 'marronnier', '낙산', 'naksan', '이화', 'ihwa',
      '大学路', '大學路', '惠化', '恵化', 'マロニエ', '骆山', '駱山', '梨花洞', '梨花壁画', '梨花壁畫'],
    address: '111 Daehak-ro 8ga-gil, Jongno-gu, Seoul',
    kind: 'activity',
    facts: 'Self-service Korean photo booth (no staff) with AI face retouching, and mini-size prints. '
      + 'A good stop before or after a play in the Daehak-ro theatre district.',
    by: '써니 2026-10-29',
  },
]

/**
 * 이 여행이 지나는 동네의 장소만. 무료 초안이 있으면 그 글(날 주제·도시·정거장 이름·설명)에서 찾고,
 * 없으면(옛 흐름) 손님이 적은 동네·숙소 지역에서 찾는다. 둘 다 없으면 넣지 않는다.
 */
function placesFor(list: Place[], input: Pick<PlanInput, 'styles' | 'stayArea'>, draft?: FreeItinerary | null): Place[] {
  const text = (draft
    ? draft.days.flatMap((d) => [d.theme, d.city ?? '', ...d.activities.flatMap((a) => [a.name, a.note ?? ''])])
    : [...input.styles, input.stayArea ?? '']
  ).join(' ').toLowerCase()
  return list.filter((c) => c.near.some((w) => text.includes(w)))
}

/** 써니·뮤조가 직접 가 본 곳 중 이 여행이 지나는 곳 */
export function curatedFor(input: Pick<PlanInput, 'styles' | 'stayArea'>, draft?: FreeItinerary | null): Place[] {
  return placesFor(CURATED, input, draft)
}

/** Claude 가 공개 출처로 모은 곳 중 이 여행이 지나는 곳 (lib/collected-places.ts) */
export function collectedFor(input: Pick<PlanInput, 'styles' | 'stayArea'>, draft?: FreeItinerary | null): Place[] {
  return placesFor(COLLECTED, input, draft)
}

function render(places: Place[]): string {
  return places.map((c) => [
    `- ${c.name} — ${c.kind}, ${c.area}`,
    `  Address: ${c.address}`,
    `  ${c.facts}`,
    c.contains?.length ? `  Contains: ${c.contains.join(', ')} — skip it for anyone whose dietary needs rule this out.` : '',
    c.alt ? `  If the queue is long: ${c.alt}.` : '',
    c.tips ? `  Tip to pass on: ${c.tips}` : '',
    c.price ? `  Price band: ${c.price}` : '',
  ].filter(Boolean).join('\n')).join('\n')
}

const RULES = `Put one in only on the day that is already in its area, and only if it fits that day (meal time,
their styles, budget, dietary needs and AVOID) — as a stop, or as one of the 5 places to eat, 5 cafes
or 5 places to stay. Never move a day to fit one in.
Describe them ONLY with the facts written here: no prices, no ingredients, flavours or menu items of
your own. For priceLevel write a price band in words (e.g. "budget", "mid-range"), never a number.
Never say we book or arrange anything there — tell them how to do it themselves.
When a place has a "Tip to pass on", give that tip with it in plain words — what to do, never blaming anyone.
A "Price band" (free / budget / mid / high) is what its priceLevel goes by. Match it to their budget: on a
tight or moderate budget pick free and budget places first, and whenever a budget place to stay fits the
day, include it among the places to stay.`

/**
 * 유료 일정 지시문에 넣는 부분. 서울이 아니거나 지나는 동네의 장소가 없으면 빈 글자.
 * 그 동네 날에만, 손님 조건(식단·피할 것·예산)과 맞을 때만 — 억지로 넣지 않는다.
 * **우리가 가 본 곳과 Claude 가 모은 곳은 따로 적는다** (써니 2026-12-06) — AI 가 모은 곳을
 * "우리가 가 봤다"고 쓰면 안 된다.
 */
export function curatedSection(input: Pick<PlanInput, 'destinations' | 'styles' | 'stayArea'>, draft?: FreeItinerary | null): string {
  if (!input.destinations.some((d) => d.trim().toLowerCase() === 'seoul')) return ''
  const ours = curatedFor(input, draft)
  const collected = collectedFor(input, draft)
  if (!ours.length && !collected.length) return ''

  const oursPart = ours.length ? `## Places our own team goes to

We have been to each of these ourselves, and this trip passes their area. ${RULES}

${render(ours)}

` : ''

  const collectedPart = collected.length ? `## Other well-known places on this route (from public sources)

These come from public sources (the Michelin Guide, official sites, tourism pages and booking-site guest reviews),
NOT from our own visits — never say or hint that we have been there, love it or vouch for it.
This trip passes their area. ${RULES}${ours.length ? `
When one of "Places our own team goes to" fits the same slot, use ours first.` : ''}

${render(collected)}

` : ''

  return oursPart + collectedPart
}
