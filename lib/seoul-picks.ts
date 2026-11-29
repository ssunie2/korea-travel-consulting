import type { PlanInput } from './types'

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
 * - **외국인 방문이 빨리 늘어난 동** — 데이터랩 같은 메뉴, 2026-08~10 직전 대비. 성수2가1동 +136% ·
 *   잠실4동 · 문래동 · 용산2가동(해방촌) +82.5%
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
}

export const SEOUL_AREAS: Area[] = [
  {
    name: 'Myeongdong · Namdaemun Market · Namsan',
    why: 'Jung-gu gets the most foreign visits in Seoul (about 23%); Myeongdong is the busiest single spot and over half the crowd at N Seoul Tower is foreign',
    flow: ['Namdaemun Market', 'Myeongdong', 'Namsan cable car', 'N Seoul Tower'],
    timing: 'markets by day, Myeongdong street food from late afternoon, the tower at sunset or after dark',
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
    `${i + 1}. ${a.name}\n   Why: ${a.why}.\n   Flow: ${a.flow.join(' → ')}\n   Timing: ${a.timing}.`,
  ).join('\n')

  // 처음인지 다시 오는지는 **코드가 갈라서** 한 줄만 준다. 두 규칙을 다 주고 AI 에게 고르라 하면 섞어 쓴다.
  // 값은 질문 흐름의 VISITS ("First time" / "Been before"). 답이 없거나 옛 값이면 처음 오는 손님으로 본다.
  const repeat = /before|again/i.test(input.visitedBefore ?? '')
  const who = repeat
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

How to use this:
- What THEY told us always wins: "Top priority", "Must visit", "Areas", "Into", and AVOID.
  Use this list to fill whatever they left open, in the order above.
${who}
- One area per day — two only if they touch. Take the day's 3 stops from that area's Flow, in that
  order or reversed, so every "travel" is a walk or a short ride. Never cross the Han River and back in one day.
- Put each stop at the time in its Timing line. Never put a palace on its closed weekday (see the list above).
- If they want to avoid crowds, keep areas 1 and 2 for a first-timer but use the quiet hours
  (palaces at opening), or swap in a rising place.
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
