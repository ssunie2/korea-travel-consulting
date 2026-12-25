/**
 * AI 가 자꾸 틀리는 말을 코드로 바로잡는다 (2026-11-14).
 *
 * 지시문에 "한복(hanbok)과 한옥(hanok)을 헷갈리지 마라"고 적어도, 영어 초안에서
 * "Wear a traditional hanok costume" · "Rent traditional hanok attire" 를 세 번 연속 썼다.
 * 경복궁에 한복을 입고 가면 무료라는 팁을 거의 매번 고르는데, 그때마다 옷을 '한옥'이라고 부른다.
 * 손님에게는 "이 사람들 한국 모르네"로 보이는 실수라 저장 전·화면에 보이기 전에 코드로 고친다.
 * 지시문에 넣었던 구분 문장은 뺐다 — 가벼운 모델이 그 문장을 그대로 팁으로 옮겨 적었다
 * ("Do not confuse hanok historical houses with hanbok traditional clothing rentals.")
 *
 * 고치는 건 '입는 것'이 분명할 때뿐이다. "stay in a hanok"(한옥에 묵기) 같은 맞는 말은 건드리지 않는다.
 */
const RULES: [RegExp, (m: string, ...g: string[]) => string][] = [
  // hanok + 옷을 뜻하는 말 → hanbok  (hanok attire / costume / clothes / outfit / dress / rental ...)
  [/\b(h)anok(?=\s+(?:attire|costumes?|cloth(?:es|ing)|outfits?|dress(?:es)?|garments?|rentals?|robes?)\b)/gi, (_m, h) => `${h}anbok`],
  // 입는다는 동사 뒤의 hanok → hanbok  (wear a traditional hanok, dressed in hanok ...)
  [/\b((?:wear|wears|wearing|wore|worn|dressed in|put on|try on|trying on)\s+(?:an?\s+|the\s+|your\s+)?(?:traditional\s+|korean\s+)?)(h)anok\b/gi, (_m, pre, h) => `${pre}${h}anbok`],
  // 한국어: 한옥을 입다 · 한옥 차림 · 한옥 대여(옷) → 한복
  [/한옥(?=(?:을|를)?\s*(?:입|차림|의상))/g, () => "한복"],
]

export function fixSlipText(s: string): string {
  return RULES.reduce((acc, [re, to]) => acc.replace(re, to as (m: string, ...g: string[]) => string), s)
}

/** 초안 전체(객체 · 배열 · 글자)를 돌며 글자마다 fixSlipText 를 건다. 모양은 그대로 */
export function fixSlips<T>(value: T): T {
  if (typeof value === "string") return fixSlipText(value) as T
  if (Array.isArray(value)) return value.map(fixSlips) as T
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fixSlips(v)])) as T
  }
  return value
}

/**
 * 예상 총액이 초안 언어가 아니라 **영어로** 나오는 실수를 바로잡는다 (써니 2026-11-30).
 *
 * 한국어 초안인데 "30,000 JPY per person · 60,000 JPY for 2" 가 나왔다. 지시문 끝의 '모양 예시'가 영어라서
 * AI 가 그 말을 그대로 옮겨 적는다. 지시문 예시도 초안 언어로 바꿨지만(lib/prompt.ts), 이미 저장된 초안과
 * 그래도 영어로 쓰는 경우를 위해 화면에 보이기 전에 코드로 한 번 더 고친다.
 *
 * 고치는 건 영어 꼴이 **통째로** 맞을 때뿐이다 — 꼴이 다르면 손대지 않는다 (틀리게 고치는 것보다 낫다).
 */
const AMOUNT = String.raw`[¥$€₩]?\s?[\d][\d,.]*(?:\s?(?:KRW|USD|EUR|JPY))?`
const ESTIMATE = new RegExp(
  String.raw`^\s*(about|approx\.?|approximately|around|roughly)?\s*(${AMOUNT})\s+per\s+person` +
  String.raw`(?:\s*[·•|,/–-]\s*(?:about|approx\.?|around)?\s*(${AMOUNT})\s+(?:in\s+total\s+)?for\s+(\d+)(?:\s+(?:people|persons|travell?ers))?(?:\s+in\s+total)?)?\s*\.?\s*$`,
  'i',
)

export function fixEstimate(text: string, language: string | null | undefined): string {
  if (!language || language === 'en') return text
  const m = ESTIMATE.exec(text)
  if (!m) return text
  const [, about, each, group, n] = m
  // 원화는 한국어에서 '원'으로 ("450,000 KRW" → "450,000원")
  const won = (a: string) => (language === 'ko' ? a.replace(/^\s*([\d,.]+)\s?KRW$/i, '$1원') : a).trim()
  if (language === 'ko') return group ? `1인 ${won(each)} · ${n}명 ${won(group)}` : `1인 ${about ? '약 ' : ''}${won(each)}`
  if (language === 'ja') return group ? `1人あたり ${each.trim()} · ${n}人で ${group.trim()}` : `1人あたり ${about ? '約' : ''}${each.trim()}`
  if (language === 'zh') return group ? `每人 ${each.trim()} · ${n}人共 ${group.trim()}` : `每人${about ? '约' : ''} ${each.trim()}`
  return text
}
