import type { FreeItinerary, PlanInput } from './types'

/**
 * 서울에 오는 외국인이 **실제로 많이 가는 곳**과 **같이 이어 가는 곳** — 무료 초안이 이것부터 채운다 (써니 2026-11-29).
 *
 * 전에는 AI 가 알아서 골랐다. 그러면 날마다 "그럴듯한 곳"이 나오지만, 처음 오는 손님이 제일 기대하는 곳
 * (명동·경복궁)이 빠지거나, 멀리 떨어진 곳을 하루에 묶는 일이 생긴다.
 *
 * 근거 (숫자와 링크는 저장소 밖 노트가 아니라 여기 주석에 남긴다 — 다음에 고칠 사람이 같은 걸 봐야 한다)
 * - **구별 외국인 방문 비율** — 한국관광 데이터랩, 국가별 방한현황(빅데이터) > 관광객 지역별 방문비율.
 *   2025-11 ~ 2026-10, 로밍 기반 일자별 순방문자. 중구 22.9 · 종로 11.8 · 마포 10.4 · 강남 9.3 · 용산 8.7 ·
 *   성동 5.2 · 영등포 4.3 · 서초 4.1 · 서대문 3.5 · 송파 3.1 (%). https://datalab.visitkorea.or.kr
 *   국적별 강남구 순위: 미국 2위(13.6) · 일본 3위(9.9) · 중국 4위(8.1) (같은 기간, 2026-12-06 받음)
 * - **외국인 방문이 빨리 늘어난 동** — 데이터랩 첫 화면 '외국인 방문자 급등 동네'(qid MM_HO_HOT_001_002_DETAIL,
 *   SIDO_CD·SGG_CD 로 구를 고른다). **전년 같은 때 대비** (처음에 '직전 대비'로 잘못 적었다 — 화면 글은 '전년 동기 대비').
 *   2026-08~10: 성수2가1동 +136% · 잠실4동 · 문래동 · 용산2가동(해방촌) +82.5%
 *   2026-09~11 강남구 (3달 외국인 방문자): 삼성1동 100만 +25.9% · 압구정동 65만 +27.5% · 청담동 37만 +20.3% ·
 *   논현2동 29만 +29.3%. 서초구: 서초2동(강남역 서쪽) 25만 +17.2%
 * - **명소별 외국인 일평균 유동인구** — 서울AI재단 2025 (SKT 로밍). 명동 100,910 · N서울타워 57,370 ·
 *   삼성역·코엑스 46,813 · 강남역 41,210 · 홍대 40,213. 늘어난 폭은 DDP +12.1% · 홍대·낙산공원 +10.5% ·
 *   광장시장 +10.4% · 경복궁 +10.2%. https://www.newsis.com/view/NISX20260721_0003717515
 * - **한강공원·청계천의 약진** — 동아일보 생활인구 분석 (2017~2025 휴가철). https://v.daum.net/v/1oiYRpcnTO
 *
 * ⚠️ **"어디서 어디로 가나"는 외국인 데이터가 없다.** 데이터랩의 '중심-연관 관광지'는 내국인 T맵 내비 기록이라
 * 백화점·영화관·터미널이 대부분이다. 그중 **걸어서나 지하철 한 번으로 이어지는 짝만** 골라 `flow` 에 썼다
 * (예: 남산케이블카 ↔ N서울타워, 국립중앙박물관 ↔ 용산어린이정원 ↔ 이촌한강공원, 망원시장 ↔ 망원한강공원).
 *
 * 숫자는 해마다 바뀐다. 다시 볼 때 위 메뉴에서 같은 기간을 받아 순서만 고치면 된다 — 지시문 모양은 그대로 둔다.
 */
type Area = {
  /** AI 에게 보이는 이름. 영어로 — 지시문은 영어로 쓰고 결과만 손님 언어로 받는다 */
  name: string
  /** 왜 이 자리인지. AI 가 순서를 함부로 바꾸지 않게 근거를 같이 준다 (손님에게는 숫자를 쓰지 말라고 막는다) */
  why: string
  /** 하루 안에서 이어 가는 순서. 서로 걸어서 또는 짧게 타고 가는 거리만 */
  flow: string[]
  /** 그 동네가 가장 좋은 때·쉬는 날. 무료 초안의 시간표가 말이 되게 */
  timing: string
  /**
   * 손님에게 그대로 건넬 주의·팁 (써니 2026-12-07). 사고·바가지·긴 줄이 보도된 곳은 **빼지 않고** 여기서 미리 알려 준다.
   * 할 일만 쓴다 — 가게 이름을 대거나 탓하지 않는다. 가게가 저지른 일(노동·폭행 등)은 팁으로 돌릴 게 없으니 애초에 넣지 않는다.
   */
  tips?: string
}

export const SEOUL_AREAS: Area[] = [
  {
    name: 'Myeongdong · Namdaemun Market · Namsan',
    why: 'Jung-gu gets the most foreign visits in Seoul (about 23%); Myeongdong is the busiest single spot and over half the crowd at N Seoul Tower is foreign',
    flow: ['Namdaemun Market', 'Myeongdong', 'Namsan cable car', 'N Seoul Tower'],
    timing: 'markets by day, Myeongdong street food from late afternoon, the tower at sunset or after dark',
    // 케이블카: 풍속 9m/s 이상 운행 중단 (서울시 https://news.seoul.go.kr/traffic/archives/10490),
    // 주말·성수기 1~2시간 대기, 명동역→승강장 846m·교차로 7곳 (머니투데이 2026-08 https://www.mt.co.kr/policy/2026/08/17/2026081711331318867),
    // 북측숲길 명동역 3번 출구→정상 25~35분 (https://mediahub.seoul.go.kr/archives/2016149)
    tips: 'the Namsan cable car stops in strong wind (9 m/s or more) and queues often run 1–2 hours at weekends and in peak season — '
      + 'go early, or walk up the Namsan North Forest Trail from Myeongdong Station exit 3 (about 25–35 minutes, uphill) or take a Namsan '
      + 'circular bus; with a wheelchair or pushchair the cable car station is about 850 m and seven road crossings from Myeongdong Station',
  },
  {
    name: 'Gyeongbokgung · Bukchon · Changdeokgung',
    why: 'Jongno-gu is second (about 12%); Gyeongbokgung is the best-rated sight among foreign visitors',
    flow: ['Gyeongbokgung Palace', 'Bukchon Hanok Village', 'Changdeokgung or Changgyeonggung Palace', 'Ikseon-dong or Insadong'],
    timing: 'palaces in the morning; Bukchon\'s main lanes are closed to visitors before 10:00 and after 17:00 (fines apply), so never suggest going earlier or later, not even in a tip; Gyeongbokgung is closed on Tuesdays, Changdeokgung on Mondays',
  },
  {
    name: 'Hongdae · Yeonnam · Mangwon',
    why: 'Mapo-gu is third (about 10%); Hongdae is among the five busiest spots and still growing',
    flow: ['Mangwon Market', 'Mangwon Han River Park', 'Yeonnam-dong (Gyeongui Line Forest Park)', 'Hongdae streets'],
    timing: 'the market from late morning, the river at sunset, Hongdae in the evening',
  },
  {
    name: 'Bongeunsa · COEX · Jamsil',
    why: 'Gangnam-gu is fourth (about 9%) and second for visitors from the US, UK and Australia; Samseong/COEX is the third-busiest spot',
    flow: ['Bongeunsa Temple', 'COEX and Starfield Library', 'Lotte World Tower (Seoul Sky)', 'Seokchon Lake'],
    timing: 'the temple in the morning, the observation deck at sunset',
  },
  {
    name: 'Sinsa · Apgujeong · Cheongdam',
    why: 'the other half of Gangnam-gu, third for visitors from Japan; foreign visits to Apgujeong and Cheongdam rose 20–28% on a year earlier, and Gangnam Station is among the five busiest spots',
    flow: ['Cheongdam fashion street', 'Dosan Park and Apgujeong Rodeo', 'Garosu-gil in Sinsa-dong', 'Jamwon Han River Park at sunset, or Gangnam Station streets after dark'],
    timing: 'boutiques and cafés open late morning; the Han River at sunset (a walk from Sinsa Station), or Gangnam Station after dark (a short ride on the Sinbundang Line)',
  },
  {
    name: 'Yongsan · Itaewon · Haebangchon',
    why: 'Yongsan-gu is fifth (about 9%); foreign visits to Haebangchon rose over 80% this autumn',
    flow: ['National Museum of Korea', "Yongsan Children's Garden or the War Memorial of Korea", 'Itaewon or Haebangchon'],
    timing: 'the museum by day, Itaewon and Haebangchon in the evening',
  },
  {
    name: 'Seongsu · Seoul Forest',
    why: 'the fastest-rising area — foreign visits to Seongsu more than doubled this autumn',
    flow: ['Seoul Forest', 'Seongsu cafés and pop-up stores', 'Ttukseom Han River Park or Eungbongsan'],
    timing: 'shops open late morning; the river or Eungbongsan at sunset',
  },
  {
    name: 'Dongdaemun · DDP · Gwangjang Market',
    why: 'DDP is the fastest-growing big sight (+12%); Gwangjang Market and Naksan Park grew about 10%',
    flow: ['Naksan Park and the city wall', 'Dongdaemun Design Plaza (DDP)', 'Gwangjang Market'],
    timing: 'Naksan Park in daylight, DDP lit up after dark, Gwangjang for an early dinner',
    // 광장시장: 메뉴판 가격 옆 정량 표시제 (서울시 2023 https://mediahub.seoul.go.kr/archives/2009699),
    // 2026-04에도 카드 안 받고 현금·계좌이체만, 중량 표시 없는 노점 보도 (https://news.tf.co.kr/read/life/2317253.htm)
    tips: 'at Gwangjang Market check the price and the portion on the stall\'s menu before you order, and carry cash — many stalls take only cash or a bank transfer',
  },
  {
    name: 'Yeouido · Han River',
    why: 'riverside parks are where foreign visits have grown most since 2017',
    flow: ['The Hyundai Seoul', 'Yeouido Han River Park', 'Noryangjin Fish Market'],
    timing: 'the park for a late-afternoon picnic and sunset, the fish market for dinner',
  },
]

/** 다시 오는 손님에게 먼저 줄 곳 — 외국인 방문이 빨리 늘어나는 곳 (데이터랩·서울AI재단) */
export const SEOUL_RISING = [
  'Seongsu', 'Haebangchon', 'Mullae-dong art lanes', 'Ikseon-dong', 'Seochon', 'Mangwon',
  'Naksan Park', 'Cheonggyecheon stream walk', 'a short hike on Bukhansan, Achasan or Gwanaksan',
]

/** 서울이 들어간 여행인지. 옛 흐름은 여러 도시를 받았다 — 서울 날에만 쓴다 */
export const goesToSeoul = (input: Pick<PlanInput, 'destinations'>) =>
  input.destinations.some((d) => d.trim().toLowerCase() === 'seoul')

/**
 * 무료 초안 지시문에 넣는 부분. 서울이 아니면 빈 글자 — 다른 도시 여행에 서울 명소를 끼워 넣지 않게.
 *
 * 손님이 직접 고른 것(꼭 갈 곳·동네·관심사·빼 달라는 것)이 **언제나 먼저**다. 이 목록은 손님이 비워 둔 날을 채운다.
 * 처음 오는 손님은 1·2번(명동·경복궁 쪽)을 꼭 넣고, 다시 오는 손님은 그 둘을 빼고 늘어나는 곳부터 채운다.
 */
export function seoulSection(input: PlanInput): string {
  if (!goesToSeoul(input)) return ''

  const areas = SEOUL_AREAS.map((a, i) =>
    `${i + 1}. ${a.name}\n   Why: ${a.why}.\n   Flow: ${a.flow.join(' → ')}\n   Timing: ${a.timing}.${a.tips ? `\n   Tips: ${a.tips}.` : ''}`,
  ).join('\n')

  // 처음인지 다시 오는지는 **코드가 갈라서** 한 줄만 준다. 두 규칙을 다 주고 AI 에게 고르라 하면 섞어 쓴다.
  // 값은 질문 흐름의 VISITS ("First time" / "Been before"). 답이 없거나 옛 값이면 처음 오는 손님으로 본다.
  const repeat = /before|again/i.test(input.visitedBefore ?? '')
  const picked = pickedAreas(input.styles)
  const who = picked.length
    ? pickedRule(picked, repeat)
    : repeat
      ? `- They have been to Seoul before: leave out areas 1 and 2 unless they asked for them.
  Build from the rising places first, then the other areas.`
      : `- They are new to Seoul${input.visitedBefore ? '' : ' (or did not say)'}: ${input.durationDays >= 2
        ? 'areas 1 and 2 must both appear.' : 'build the day from area 1 or 2, whichever fits their styles.'}
  Then go down the list, skipping any area that clashes with their styles.`

  return `## Seoul: start from where visitors actually go

The areas below come from foreign visitors' mobile-roaming data (Korea Tourism Data Lab,
Nov 2025 – Oct 2026) and Seoul AI Foundation's 2025 foreign foot-traffic count.
They decide WHICH areas fill the days. Each "Flow" lists stops that sit next to each other —
use it to ORDER a day.

Areas, most-visited first:
${areas}

Rising places (foreign visits growing fastest): ${SEOUL_RISING.join(', ')}.

Weekdays of this trip: ${weekdays(input.startDate, input.durationDays)}.
${closedLines(input)}
How to use this:
- What THEY told us always wins: "Top priority", "Must visit", "Areas", "Into", and AVOID.
  ${picked.length ? 'Use the list for the stops and their order inside each area.' : 'Use this list to fill whatever they left open, in the order above.'}
${who}
- One area per day — two only if they touch. Take the day's 3 stops from that area's Flow, in that
  order or reversed, so every "travel" is a walk or a short ride. Never cross the Han River and back in one day.
- Put each stop at the time in its Timing line. Never put a palace on its closed weekday, or any place on a day
  it is closed (see the list above).
- When you use a stop that has a "Tips" line, pass that tip on as the stop's local tip, in your own plain words.
  Keep it practical — what to do — and never name or blame a particular shop or stall. The numbers in a Tips line
  may be passed on; the visitor-data numbers may not.
- If they want to avoid crowds, ${picked.length ? 'keep their areas but use the quiet hours (palaces at opening).' : `keep areas 1 and 2 for a first-timer but use the quiet hours
  (palaces at opening), or swap in a rising place.`}
- These numbers are for you. Never quote them, and never describe a place by its data —
  no "popular with foreigners", "most-visited", "fastest-rising", "trending now" in the plan,
  the summary or the title. The route itself should show it.

`
}

/**
 * 며칠째가 무슨 요일인지 — "Day 1 Thu, Day 2 Fri". **AI 에게 세게 하지 않는다** (lib/date.ts 와 같은 이유:
 * 맡기면 요일을 틀린다). 궁궐 쉬는 날(경복궁 화·창덕궁 월)을 피하려면 요일이 맞아야 한다. UTC 로만 센다.
 */
export function weekdays(startDate: string, days: number): string {
  const start = new Date(`${startDate}T00:00:00Z`)
  if (Number.isNaN(start.getTime())) return 'unknown'
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(start)
    d.setUTCDate(d.getUTCDate() + i)
    return `Day ${i + 1} ${names[d.getUTCDay()]}`
  }).join(', ')
}

/**
 * 쉬는 날 — 흐름(flow)에 들어 있는 궁궐만. 이름은 초안이 쓰는 네 언어로 다 적는다 (한국어·영어·일본어·중국어).
 * 2026-11-29 써니 초안: 요일 목록만 줬더니 **화요일에 경복궁**을 넣었다. 그래서 날마다 "이 날은 여기 닫음"을 따로 적고,
 * 만든 뒤에도 코드로 한 번 더 본다 (closedClashes).
 */
const CLOSED: { place: string; names: RegExp; weekday: number }[] = [
  { place: 'Gyeongbokgung Palace', names: /경복궁|gyeongbokgung|景福[宮宫]/i, weekday: 2 },
  { place: 'Changdeokgung Palace', names: /창덕궁|changdeokgung|昌德[宮宫]/i, weekday: 1 },
  { place: 'Changgyeonggung Palace', names: /창경궁|changgyeonggung|昌[慶庆][宮宫]/i, weekday: 1 },
]
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/**
 * 날짜로 닫는 곳 — 공사·휴관. 요일 쉬는 날과 똑같이 날마다 적고, 만든 뒤에도 본다.
 * - N서울타워(YTN서울타워): 2027년 1~3월 리뉴얼 휴관 (YTN 2026-12-03 발표). 정확한 날짜는 아직 없어 1/1~3/31 로 잡았다.
 *   아래층 서울타워플라자 식당·카페는 연다 — 그래서 '플라자'가 붙은 이름은 걸지 않는다. **다시 열면 이 줄을 지운다.**
 *   https://www.wikitree.co.kr/articles/1180023 · https://www.ytn.co.kr/_ln/0115_202612040827136520
 */
const CLOSED_DATES: { place: string; names: RegExp; from: string; to: string; why: string }[] = [
  {
    place: 'N Seoul Tower',
    names: /(?:서울타워|남산타워|seoul tower|namsan tower|首[尔爾]塔|南山塔|ソウルタワー|南山タワー)(?!\s*(?:플라자|plaza))/i,
    from: '2027-01-01',
    to: '2027-03-31',
    why: 'under renovation from January to March 2027 (the cafés and restaurants at its base stay open); end the day on Namsan\'s trails or summit instead',
  },
]

/** 며칠째의 날짜 'YYYY-MM-DD'. 날짜가 이상하면 null */
function dateOf(startDate: string, dayNumber: number): string | null {
  const d = new Date(`${startDate}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return null
  d.setUTCDate(d.getUTCDate() + dayNumber - 1)
  return d.toISOString().slice(0, 10)
}

/** 그날 날짜로 닫는 곳 */
const closedOnDate = (date: string | null) => (date ? CLOSED_DATES.filter((c) => c.from <= date && date <= c.to) : [])

/** 며칠째가 무슨 요일인지 (0 = 일요일). 날짜가 이상하면 null */
function weekdayOf(startDate: string, dayNumber: number): number | null {
  const d = new Date(`${startDate}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return null
  d.setUTCDate(d.getUTCDate() + dayNumber - 1)
  return d.getUTCDay()
}

/** 이 여행에서 닫는 날만 한 줄씩 — "Day 2 (Tue): Gyeongbokgung Palace is CLOSED." 없으면 빈 글자 */
export function closedLines(input: Pick<PlanInput, 'startDate' | 'durationDays'>): string {
  const lines: string[] = []
  for (let day = 1; day <= input.durationDays; day++) {
    const wd = weekdayOf(input.startDate, day)
    if (wd === null) continue
    const shut = CLOSED.filter((c) => c.weekday === wd).map((c) => c.place)
    if (shut.length) lines.push(`- Day ${day} (${DAY_NAMES[wd]}): ${shut.join(' and ')} ${shut.length > 1 ? 'are' : 'is'} CLOSED. Do not put ${shut.length > 1 ? 'them' : 'it'} on Day ${day}.`)
    for (const c of closedOnDate(dateOf(input.startDate, day))) {
      lines.push(`- Day ${day} (${DAY_NAMES[wd]}): ${c.place} is CLOSED — ${c.why}. Do not put it on Day ${day}.`)
    }
  }
  return lines.length ? `Closed on this trip — follow exactly:\n${lines.join('\n')}\n` : ''
}

/**
 * 만든 초안에서 쉬는 날에 들어간 궁궐을 찾는다. 서울 여행이 아니면 늘 빈 목록.
 * route.ts 가 하나라도 있으면 한 번 다시 만든다 — 손님이 닫힌 문 앞에 서게 할 수는 없다.
 */
export function closedClashes(itinerary: Pick<FreeItinerary, 'days'>, input: Pick<PlanInput, 'startDate' | 'destinations'>) {
  if (!goesToSeoul(input)) return []
  const out: { dayNumber: number; place: string; weekday: string; renovation?: true }[] = []
  for (const day of itinerary.days ?? []) {
    const wd = weekdayOf(input.startDate, day.dayNumber)
    if (wd === null) continue
    for (const c of CLOSED) {
      if (c.weekday === wd && day.activities?.some((a) => c.names.test(a.name))) {
        out.push({ dayNumber: day.dayNumber, place: c.place, weekday: DAY_NAMES[wd] })
      }
    }
    for (const c of closedOnDate(dateOf(input.startDate, day.dayNumber))) {
      if (day.activities?.some((a) => c.names.test(a.name))) {
        out.push({ dayNumber: day.dayNumber, place: c.place, weekday: DAY_NAMES[wd], renovation: true })
      }
    }
  }
  return out
}

/** 다시 만들 때 지시문 끝에 붙이는 말 */
export function clashNote(clashes: ReturnType<typeof closedClashes>): string {
  return `\n\nIMPORTANT — your last draft broke the closed days: ${clashes
    .map((c) => `${c.place} on Day ${c.dayNumber} (${c.weekday}), when it is closed${c.renovation ? ' for renovation' : ''}`)
    .join('; ')}. Move each to a day it is open — or, if it is closed for renovation, replace it with an open place nearby.
Keep everything else as good as before.`
}

/**
 * 손님이 고른 동네 → 그 동네가 덮는 SEOUL_AREAS 번호(1부터)와 **붙어 있는** 번호.
 *
 * 써니 2026-11-29: 4일 여행에 동네를 몇 곳만 골랐더니 남는 날에 고르지 않은 성수·용산이 들어갔다.
 * → **남는 날은 고른 동네 근처로만 채운다** (써니가 고름). 근처 중에서는 많이 가는 순.
 * 왼쪽은 질문 흐름(app/mohallae/plan/flow.ts AREAS)의 value 앞부분이다 — 줄이 길면 "Bukchon" 처럼 앞 단어만 온다.
 */
const NEAR: { match: RegExp; covers: number[]; near: number[] }[] = [
  { match: /^gwanghwamun/i, covers: [2], near: [1, 8] },
  { match: /^bukchon/i, covers: [2], near: [1, 8] },
  { match: /^myeongdong/i, covers: [1], near: [2, 6, 8] },
  { match: /^dongdaemun/i, covers: [8], near: [1, 2, 7] },
  { match: /^euljiro/i, covers: [8], near: [1, 2, 7] },
  { match: /^hongdae/i, covers: [3], near: [1, 9] },
  // 서울숲역 ↔ 압구정로데오역은 수인분당선 한 정거장 — 강 건너지만 짧다
  { match: /^seongsu/i, covers: [7], near: [4, 5, 8] },
  { match: /^itaewon/i, covers: [6], near: [1, 9] },
  { match: /^yongsan/i, covers: [6], near: [1, 9] },
  { match: /^yeouido/i, covers: [9], near: [3, 6] },
  // 2026-12-06 전에는 강남을 골라도 덮는 동네가 없었다(covers: []) — 신사·압구정·청담을 5번으로 넣었다
  { match: /^gangnam/i, covers: [5], near: [4, 6, 7] },
  { match: /^jamsil/i, covers: [4], near: [5, 7] },
]

/** styles 의 "Areas: …" 줄에서 고른 동네만. '잘 모르겠어요'("please suggest")면 빈 목록 */
export function pickedAreas(styles: string[]): string[] {
  const lines = styles.filter((l) => /^areas:/i.test(l.trim()))
  if (lines.some((l) => /please suggest/i.test(l))) return []
  return lines.flatMap((l) => l.replace(/^areas:\s*/i, '').split(',')).map((a) => a.trim()).filter(Boolean)
}

/** 고른 동네가 있을 때의 규칙 줄 — 고른 곳 먼저, 남는 날은 근처만 */
function pickedRule(picked: string[], repeat: boolean): string {
  const hits = picked.map((p) => NEAR.find((n) => n.match.test(p)))
  const covered = new Set(hits.flatMap((h) => h?.covers ?? []))
  let near = [...new Set(hits.flatMap((h) => h?.near ?? []))].filter((n) => !covered.has(n)).sort((a, b) => a - b)
  // 다시 오는 손님에게는 근처라도 1·2번(명동·경복궁 쪽)을 뒤로 — 고른 게 아니면
  if (repeat) near = [...near.filter((n) => n > 2), ...near.filter((n) => n <= 2)]
  const nearLine = near.length
    ? `fill them ONLY from these nearby areas, in this order: ${near.map((n) => `${n}. ${SEOUL_AREAS[n - 1].name}`).join('; ')}.`
    : 'spend them in the areas they picked, with different stops.'
  return `- They picked these areas: ${picked.join(', ')}. Give each picked area its own day first
  (combine two picked areas in one day only if there are more picks than days and they touch).
- If days are left over, ${nearLine}
  If you still have days left, spend them in the areas they picked, with different stops.
- Never add an area that is not in their picks or this nearby list — they will notice.
  Only a place they named under "Must visit" or "Top priority" may sit outside it.`
}
