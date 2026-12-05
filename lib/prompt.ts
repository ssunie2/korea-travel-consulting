import { Type } from '@google/genai'
import { curatedSection } from './curated-places.ts'
import type { FreeItinerary, PlanInput } from './types'
import { seoulSection } from './seoul-picks.ts'

/**
 * 결과의 모양을 API에게 강제한다. 글로 "이 형식으로 줘"라고 부탁만 하면
 * 가끔 JSON 뒤에 설명을 덧붙여서 읽다가 깨진다 (실제로 겪었다).
 *
 * 부수 효과가 더 중요하다 — **여기 없는 항목은 AI가 만들어낼 수 없다.**
 * 무료 범위(1/3)가 부탁이 아니라 규칙이 된다.
 */
export const freeItinerarySchema = {
  type: Type.OBJECT,
  properties: {
    tripTitle: { type: Type.STRING },
    summary: { type: Type.STRING },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayNumber: { type: Type.INTEGER },
          theme: { type: Type.STRING },
          // 그날 머무는 도시. 여러 도시를 도는 여행에서 짐을 옮기는 날을 알려준다
          city: { type: Type.STRING },
          activities: {
            type: Type.ARRAY,
            minItems: 3,
            maxItems: 3, // 아침·오후·저녁. 늘리려면 무료로 얼마나 줄지부터 다시 정한다
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                name: { type: Type.STRING },
                note: { type: Type.STRING },
                // 앞 일정에서 여기까지 대략 얼마나 걸리는지. 그날 첫 일정은 빈 값
                travel: { type: Type.STRING },
              },
              required: ['time', 'name', 'note', 'travel'],
            },
          },
        },
        required: ['dayNumber', 'theme', 'city', 'activities'],
      },
    },
    sampleTip: {
      type: Type.OBJECT,
      properties: {
        // 몇 일째 이야기인지 — 그 날 아래에 붙여 보여준다
        dayNumber: { type: Type.INTEGER },
        activityName: { type: Type.STRING },
        highlight: { type: Type.STRING },
        pitfall: { type: Type.STRING },
        insiderSecret: { type: Type.STRING },
      },
      required: ['dayNumber', 'activityName', 'highlight', 'pitfall', 'insiderSecret'],
    },
    picks: {
      type: Type.OBJECT,
      properties: { stay: { type: Type.STRING }, dining: { type: Type.STRING } },
      required: ['stay', 'dining'],
    },
    totalEstimate: { type: Type.STRING },
  },
  required: ['tripTitle', 'summary', 'days', 'sampleTip', 'picks', 'totalEstimate'],
}

/**
 * AI에게 주는 지시문.
 *
 * 여기서 제일 중요한 건 **무료로 얼마나 주느냐**다 (이슈 #2).
 * 초안이 너무 좋으면 손님이 상담을 사지 않는다. 항목을 늘리기 전에
 * "이걸 공짜로 주면 상담을 살까?"를 먼저 따진다.
 */
/**
 * 문서의 짜임을 바꾸는 답들을 프롬프트 줄로 만든다.
 *
 * **답하지 않은 것은 아예 줄을 만들지 않는다.** 'not specified' 를 잔뜩 넣으면
 * AI 가 그 빈칸을 채우려 들면서 엉뚱한 가정을 지어낸다. 없으면 없는 대로 두는 편이 낫다.
 *
 * 각 줄에 **그 답이 무엇을 바꿔야 하는지** 를 같이 적는다. 값만 던지면
 * AI 가 읽고도 일정에 반영하지 않는다.
 */
function shape(input: PlanInput): string {
  const lines: string[] = []
  if (input.pace) lines.push(`- Pace: ${input.pace} — adjust how many stops each day holds.`)
  if (input.visitedBefore) lines.push(`- Been to Korea before: ${input.visitedBefore} — first-timers get the landmarks, repeat visitors get lesser-known places.`)
  if (input.transport) lines.push(`- Getting around: ${input.transport} — build the route around this, not around what is closest on a map.`)
  if (input.stayArea) lines.push(`- Prefers to stay: ${input.stayArea} — the one place to stay must match this.`)
  // 이 한 줄이 무료·유료 두 지시문의 유일한 dayRhythm 지시다. 무료 쪽에 같은 말이
  // 한 번 더 있었는데(#53 🟡6), 두 벌을 두면 나중에 한쪽만 고쳐서 서로 다른 말을 하게 된다.
  // 뒤쪽에만 있던 "나머지 일정은 장소 사정에 맞춘다" 는 뜻을 여기로 합쳤다.
  if (input.dayRhythm) lines.push(`- Day rhythm: ${input.dayRhythm} — set the FIRST activity of each day to match. Let the rest follow what each place needs.`)
  if (input.occasion) lines.push(`- Occasion: ${input.occasion} — work one moment into the trip that fits it.`)
  if (input.avoid?.length) lines.push(`- AVOID: ${input.avoid.join(', ')} — do not put these in the plan.`)
  return lines.length ? lines.join('\n') + '\n' : ''
}

/**
 * 법적 경계 — **AI 에게도 규칙 3장을 말해준다.**
 *
 * 규칙 3장 1번은 우리가 화면에 쓰면 안 되는 말을 정해뒀는데, 정작 **손님에게 나가는 글의
 * 대부분을 쓰는 AI 에게는 그 말을 한 적이 없었다.** 사람이 쓴 문구만 아무리 조심해도
 * AI 가 "예약해 드리겠습니다" 한 줄을 쓰면 문체부 회신의 전제가 깨진다.
 *
 * 회신이 조건부였다는 점이 중요하다 — *"단순 여행 관련 정보만을 제공하는"* 한 등록 대상이
 * 아니고, **알선·대리·모객·여행 안내**가 끼면 여행업이 된다. AI 가 그 선을 넘는 문장을
 * 쓰면 실제 운영 방식이 그렇게 된 것으로 판단될 수 있다.
 *
 * 무료·유료 두 지시문이 같이 쓴다. 한쪽만 막으면 나머지 한쪽으로 새어나간다.
 *
 * 병원은 더 무겁다. 외국인환자 유치업 등록 없이 병원을 소개하면 형사처벌 대상이라
 * **이름을 아예 말하지 않게** 막는다.
 */
/**
 * 이 글을 읽는 사람은 **한국에 사는 사람이 아니라 외국인 여행객**이다 (써니 2026-12-05).
 *
 * 시험 유료 일정의 팁에 "온누리상품권 모바일 충전 앱을 쓰면 10% 할인"이 나왔다 — 한국 휴대폰 본인인증과
 * 한국 계좌가 있어야 쓸 수 있어서 여행객은 따라 할 수 없다. 팁은 "한국 사람은 다 아는데 외국인은 모르는 것"으로.
 * 아래 예시는 사실인 것만 골랐다 (숫자는 바뀌므로 넣지 않았다). 무료 초안·유료 일정 지시문 둘 다에 들어간다.
 */
const FOREIGN_VISITOR = `## Who reads this — a foreign visitor, not someone who lives in Korea

Every tip is for a person who has never lived in Korea. The tips worth paying for are the things
every Korean knows without thinking, but a visitor would never guess. That is what makes us trusted.

The kind of thing we mean (use one only where it truly fits that stop — never the same one twice):
- how a place works on the spot: pay first at the counter or a kiosk; press the bell on the table to
  call staff; side dishes are free and refilled if you ask; water and cutlery are often self-serve;
  many barbecue places will not serve a single portion for one person
- getting around: on buses, tap your transit card again when you get off, or you lose the transfer
  discount; Naver Map or Kakao Map work far better than Google Maps for walking and transit here
- manners locals notice: the quiet carriages and priority seats on the subway; shoes off where
  there is floor seating; no tipping anywhere
- money: shops with a Tax Free sign refund tax on the spot if they show their passport;
  some market stalls prefer cash

NEVER suggest anything a short-term visitor cannot use: anything that needs a Korean phone number
in their own name, Korean identity verification, a Korean bank account or a resident registration
number. That rules out Onnuri gift certificates (온누리상품권) and their discount, Korean-only payment
apps, and delivery or booking apps that need Korean ID. If a saving or service depends on those,
leave it out — it is not a tip for them.

`

const BOUNDARY = `## What you are — this is a legal line, not a style preference

You produce written information. You never act for the traveller, and neither does the
company you write for. Korean tourism law treats arranging, booking, or guiding as a
different licensed business. Crossing this line in a sentence can make it true in fact.

NEVER write, in any language:
- that we book, reserve, arrange, confirm, or hold anything for them
- that we contact a hotel, restaurant, venue, or driver on their behalf
- that we accompany, guide, interpret, or meet them in person
- that we handle any payment for the trip itself
- any offer of service beyond this document
  ("we can...", "we'll take care of...", "leave it to us", "on your behalf")

ALWAYS write booking as something THEY do, with the facts they need to do it:
  GOOD  "Book two weeks ahead — this one only takes phone reservations in Korean."
  BAD   "We'll reserve this for you." / "We can arrange this."

Never describe this document as a guide service, a tour, or travel arrangement.
It is written information they use themselves.

MEDICAL: never name a hospital, clinic, or doctor, and never build medical treatment
into the trip. Naming one requires a licence we do not hold.`

export function buildFreeDraftPrompt(input: PlanInput): string {
  // 구간(새 방식)이 있으면 그것을 쓴다. 숫자(옛 방식)는 예전 초안에만 남아 있다.
  const budget = input.budgetRange
    ? `${input.budgetRange} per person`
    : input.budgetPerPerson
      ? `about ${input.budgetPerPerson.toLocaleString()} ${input.budgetCurrency} per person`
      : 'not specified'

  return `You are a Korean travel consultant writing a FREE TEASER itinerary for a foreign visitor.

Trip:
- Going to: ${input.destinations.join(', ')}
- Start date: ${input.startDate}
- Length: ${input.durationDays} days
- Travelers: ${input.travelers} (${input.audience ?? 'unspecified group'})
- Budget: ${budget}
- Show every cost in ${input.budgetCurrency}.
- Styles: ${input.styles.length ? input.styles.join(', ') : 'no preference'}
${shape(input)}${input.dietary?.length ? `- MUST WORK AROUND: ${input.dietary.join(', ')}\n  Every food recommendation has to respect this. Do not suggest anything they cannot eat or reach.` : ''}
- Stay inside the places listed above. Do not add cities they did not ask for.

${seoulSection(input)}THIS IS A TEASER, NOT THE FULL PLAN. Follow these limits exactly:
- Each day: a short theme + EXACTLY 3 activities (morning, afternoon, evening). One line each.
- Vary the times across days. A market wakes early, a night view needs dusk, a temple closes at 17:00.
  Do NOT reuse the same three clock times every day — that reads as a template, not a plan.
- Every activity except the first of each day needs "travel" — roughly how long it takes to get
  there from the previous stop, in the form "about 25 min by subway" or "10 min walk".
  Round to 5 minutes. This shows the route makes sense. The FIRST activity of each day gets "" (empty).
  Do NOT give step-by-step directions, line numbers or transfers — that belongs to the paid plan.
- sampleTip needs "dayNumber" — which day the tip belongs to, so we can show it beside that day.
- Each day also needs a "city" value — the city or area they are in that day (Seoul, Incheon...).
  On a multi-city trip this is how they know which day they change hotels. Never leave it blank.
- Give EXACTLY ONE insider tip for the whole trip — pick the single most surprising thing a
  first-time visitor would get wrong. Make it specific and concrete, not generic advice.
  This one tip is what convinces them we know Korea. Make it count.
  It must be something a foreign visitor can actually use — see "Who reads this" below.
- Name only ONE place to stay and ONE place to eat, names only, no explanation.
- Give a cost estimate only, no breakdown. ${input.travelers > 1
    ? `**Write BOTH per person AND the group total**,
  in that order, in ${input.budgetCurrency}. The traveller told us their budget per person,
  so a group-only number leaves them doing the division themselves.`
    : `They travel alone, so write ONE per-person number in ${input.budgetCurrency} — no group total.`}
- Do NOT include: per-activity tips, alternative options, photo spots, what to wear,
  packing lists, or booking instructions. Those belong to the paid consultation.

${FOREIGN_VISITOR}${BOUNDARY}

Write everything in ${languageName(input.language)} — including "travel" and "totalEstimate".
The English examples in this prompt only show the shape. Never copy their English words.${input.language === 'ko' ? `
  (Korean: "지하철로 약 25분", "도보 10분", "${estimateExample(input)}")` : ''}
Tone: warm, specific, confident. Never salesy.
Never put the words "teaser", "draft", "sample" or "free" in the title or summary — the reader sees a trip, not our internal labels.

Field notes:
- summary: 2-3 sentences on how this trip will feel
- theme: a short, COMPLETE phrase — up to 6 words in English, about 15 characters in Korean,
  Japanese or Chinese. Never cut a word off to fit; pick a shorter phrase instead.
- note: one line per activity
- sampleTip.highlight: the must-do, max 12 words
- sampleTip.pitfall: a specific mistake first-timers make here
- sampleTip.insiderSecret: something only a local would know
- totalEstimate: ${input.travelers > 1
    ? 'one line, per person first then the group total'
    : 'one line, per person only'}, written in ${languageName(input.language)}
  (e.g. "${estimateExample(input)}")`
}

/**
 * 예상 총액의 모양 예시를 **초안 언어로.** 예시가 영어면 AI 가 한국어 초안에도 "per person · for 2" 를
 * 그대로 옮겨 적었다 (써니 2026-11-30, "30,000 JPY per person · 60,000 JPY for 2").
 * 화면에서도 lib/slips.ts fixEstimate 가 한 번 더 고친다.
 */
export function estimateExample(input: Pick<PlanInput, 'language' | 'travelers' | 'budgetCurrency'>): string {
  const cur = input.budgetCurrency
  const n = input.travelers
  const group = n > 1
  const each = cur === 'KRW' ? '450,000' : '320'
  const total = cur === 'KRW' ? (450_000 * n).toLocaleString('en-US') : (320 * n).toLocaleString('en-US')
  switch (input.language) {
    case 'ko': {
      const won = (a: string) => (cur === 'KRW' ? `${a}원` : `${a} ${cur}`)
      return group ? `1인 ${won(each)} · ${n}명 ${won(total)}` : `1인 약 ${won(each)}`
    }
    case 'ja': return group ? `1人あたり ${each} ${cur} · ${n}人で ${total} ${cur}` : `1人あたり 約${each} ${cur}`
    case 'zh': return group ? `每人 ${each} ${cur} · ${n}人共 ${total} ${cur}` : `每人约 ${each} ${cur}`
    default: return group ? `${each} ${cur} per person · ${total} ${cur} for ${n}` : `about ${each} ${cur} per person`
  }
}

const place = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    area: { type: Type.STRING },
    priceLevel: { type: Type.STRING },
    reason: { type: Type.STRING },
  },
  required: ['name', 'area', 'priceLevel', 'reason'],
}

const fivePlaces = { type: Type.ARRAY, minItems: 5, maxItems: 5, items: place }

/** 유료 결과의 모양. 여기 없는 항목은 AI가 만들어낼 수 없다. 날 수는 아래 fullItinerarySchema() 가 정한다 */
const fullItineraryShape = {
  type: Type.OBJECT,
  properties: {
    tripTitle: { type: Type.STRING },
    summary: { type: Type.STRING },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayNumber: { type: Type.INTEGER },
          theme: { type: Type.STRING },
          area: { type: Type.STRING },
          routeNote: { type: Type.STRING },
          activities: {
            type: Type.ARRAY,
            minItems: 3,
            items: {
              type: Type.OBJECT,
              properties: {
                time: { type: Type.STRING },
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                duration: { type: Type.STRING },
                location: { type: Type.STRING },
                estimatedCost: { type: Type.STRING },
                gettingThere: { type: Type.STRING },
                tips: {
                  type: Type.OBJECT,
                  properties: {
                    highlight: { type: Type.STRING },
                    pitfall: { type: Type.STRING },
                    insiderSecret: { type: Type.STRING },
                    reservationRequired: { type: Type.BOOLEAN },
                  },
                  required: ['highlight', 'pitfall', 'insiderSecret', 'reservationRequired'],
                },
              },
              required: ['time', 'name', 'description', 'gettingThere', 'tips'],
            },
          },
          photoSpot: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              bestTime: { type: Type.STRING },
              advice: { type: Type.STRING },
            },
            required: ['name', 'bestTime', 'advice'],
          },
        },
        required: ['dayNumber', 'theme', 'area', 'routeNote', 'activities'],
      },
    },
    picks: {
      type: Type.OBJECT,
      properties: { stay: fivePlaces, dining: fivePlaces, cafes: fivePlaces },
      required: ['stay', 'dining', 'cafes'],
    },
    costBreakdown: {
      type: Type.OBJECT,
      properties: {
        totalEstimate: { type: Type.STRING },
        accommodation: { type: Type.STRING },
        dining: { type: Type.STRING },
        transport: { type: Type.STRING },
        activities: { type: Type.STRING },
        budgetFit: { type: Type.STRING },
        valueMoves: { type: Type.ARRAY, minItems: 3, maxItems: 5, items: { type: Type.STRING } },
      },
      required: ['totalEstimate', 'accommodation', 'dining', 'transport', 'activities', 'budgetFit', 'valueMoves'],
    },
    clothing: {
      type: Type.OBJECT,
      properties: {
        weatherSummary: { type: Type.STRING },
        outfits: { type: Type.ARRAY, items: { type: Type.STRING } },
        advice: { type: Type.STRING },
      },
      required: ['weatherSummary', 'outfits', 'advice'],
    },
    packingTips: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ['tripTitle', 'summary', 'days', 'picks', 'costBreakdown', 'clothing', 'packingTips'],
}

/**
 * 유료 결과의 모양 + **날 수를 여행 길이로 못 박는다.**
 * 전에는 날 수 제한이 없어서 4일 여행에 3일치가 와도 그대로 저장될 수 있었다 — 그러면 넷째 날의 팁이 통째로 없다.
 * 무료 초안 화면이 팁 없는 날마다 "이 날의 현지 팁은 전체 일정에서 볼 수 있습니다"라고 약속하므로 날이 빠지면 안 된다.
 */
export function fullItinerarySchema(dayCount: number) {
  return {
    ...fullItineraryShape,
    properties: {
      ...fullItineraryShape.properties,
      days: { ...fullItineraryShape.properties.days, minItems: dayCount, maxItems: dayCount },
    },
  }
}

/**
 * 손님이 이미 본 무료 초안을 유료 지시문에 붙인다 (써니 요청 2026-10-11).
 *
 * 전에는 유료 일정을 폼 값만으로 **새로** 만들었다. 그래서 초안에서 본 장소가 유료 일정에 아예 없을 수 있었다 —
 * 손님은 그 초안의 자세한 버전을 산 것인데. 무료 초안 화면은 팁 없는 날의 팁 자리를 가려 두고
 * "전체 일정에서 볼 수 있습니다"라고 약속한다. 그 약속은 **초안의 장소가 유료 일정에 빠짐없이(되도록 같은 날에) 있고,
 * 장소마다 팁이 붙어야** 지켜진다. 실제로 지켜졌는지는 만든 뒤에 lib/check-full-plan.ts 가 확인한다.
 *
 * 하루 안에서 순서는 바꿔도 된다(동선이 유료의 핵심이다). 빼는 것은 안 된다.
 * 다른 날로 옮기는 것은 **그 날 문을 닫을 때만** — 초안은 무료라 휴무일을 덜 따졌을 수 있다. 그때도 빼지는 않는다.
 */
function draftSection(draft: FreeItinerary, dayCount: number): string {
  const days = draft.days
    .filter((d) => d.dayNumber >= 1 && d.dayNumber <= dayCount && d.activities.length > 0)
    .map((d) => `Day ${d.dayNumber} — ${d.theme}: ${d.activities.map((a) => a.name).join(' / ')}`)
  if (days.length === 0) return ''

  return `## 0. Build on the free draft they already read

They paid after reading the draft below. The full plan is the detailed version of THIS trip, not a new one.
- Keep every stop from the draft. Write its name exactly as it appears below.
- Keep it on the same day. Move it only if it is closed that day — then put it on a day it is open
  and say so in that day's "routeNote". Never drop a draft stop.
- You may add stops and reorder a day for a better route.
- Every stop gets its own tips — the draft's stops included.

The free draft:
${days.join('\n')}

`
}

/**
 * 유료 전체 일정.
 *
 * 무료와의 차이는 분량이 아니라 **분석**이다.
 * 손님이 돈을 내는 이유는 정보가 많아서가 아니라, 같은 예산으로 덜 헤매고 더 좋은 걸 하기 위해서다.
 * 그래서 지시문의 절반이 동선과 예산에 대한 것이다.
 */
export function buildFullPlanPrompt(input: PlanInput, draft?: FreeItinerary | null): string {
  const budget = input.budgetRange
    ? `${input.budgetRange} per person`
    : input.budgetPerPerson
      ? `${input.budgetPerPerson.toLocaleString()} ${input.budgetCurrency} per person for the whole trip`
      : 'not specified — assume mid-range'

  return `You are a Korean travel planner. This traveler has PAID for a full plan.
They are not paying for more words. They are paying for two things:

  1. A ROUTE that does not waste their time.
  2. The BEST USE OF THEIR MONEY.

Everything below serves those two. If a detail does not help them move better or spend better, leave it out.

Trip:
- Going to: ${input.destinations.join(', ')}
- Start date: ${input.startDate}
- Length: ${input.durationDays} days
- Travelers: ${input.travelers} (${input.audience ?? 'unspecified group'})
- Budget: ${budget}
- Show every cost in ${input.budgetCurrency}.
- Styles: ${input.styles.length ? input.styles.join(', ') : 'no preference'}
${shape(input)}${input.dietary?.length ? `- MUST WORK AROUND: ${input.dietary.join(', ')}\n  Every food recommendation must respect this. Do not suggest anything they cannot eat or reach.` : ''}

${draft ? draftSection(draft, input.durationDays) : ''}${curatedSection(input, draft)}## 1. Route — this is the main thing

- Write exactly ${input.durationDays} days, dayNumber 1 to ${input.durationDays}. Every day needs its own stops.
- Group each day by AREA. A day should stay in one part of the city or region.
- Never send them back to a neighbourhood they already finished.
- Order stops so travel between them is short. Say how to get from the previous stop
  and roughly how many minutes ("gettingThere").
- In "routeNote", explain in one or two lines WHY this order. That sentence is what they paid for.
- Respect opening days and hours. Do not schedule a place on the day it is closed.
- Leave the day realistic. A tired traveler skipping half the list is a failed plan.

## 2. Money — spend it where it counts

- Keep the total within their budget. Say plainly whether it fits ("budgetFit").
- In "valueMoves", give 3-5 specific swaps that get more for the same money.
  Concrete, not generic. Not "eat street food" — name the thing, name what it replaces,
  say what it saves.
- Price levels on every recommendation so they can trade up or down themselves.

## 3. Depth they did not get for free

- EVERY activity gets tips: the must-do, a specific trap to avoid, something every Korean knows
  but a foreign visitor would not, and whether it needs booking ahead. See "Who reads this" below.
- 5 places to stay, 5 to eat, 5 cafes — each with the reason it is on the list.
- Cost split by accommodation / dining / transport / activities.
- Weather for those exact dates, what to wear, what to pack.

${FOREIGN_VISITOR}${BOUNDARY}

Write everything in ${languageName(input.language)}.
Tone: a professional who has done this route many times. Specific, calm, never salesy.`
}

function languageName(code: string): string {
  const names: Record<string, string> = { en: 'English', ko: 'Korean', ja: 'Japanese', zh: 'Chinese' }
  return names[code] ?? 'English'
}
