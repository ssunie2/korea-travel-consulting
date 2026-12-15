// 실행: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CURATED, collectedFor, curatedFor, curatedSection } from './curated-places.ts'
import { COLLECTED } from './collected-places.ts'
import { buildFreeDraftPrompt, buildFullPlanPrompt } from './prompt.ts'
import type { FreeItinerary, PlanInput } from './types.ts'

const seoul: PlanInput = {
  destinations: ['Seoul'],
  startDate: '2026-12-14',
  durationDays: 3,
  travelers: 2,
  budgetCurrency: 'KRW',
  styles: [],
  language: 'ko',
}

/** 2026-12-05 시험 유료 일정과 같은 동선 — 명동 · 경복궁 · 홍대. 신사·잠실은 지나지 않는다 */
const day = (dayNumber: number, theme: string, ...names: string[]) => ({
  dayNumber,
  theme,
  activities: names.map((name) => ({ time: '', name, note: '' })),
})
const draft = {
  tripTitle: '',
  summary: '',
  days: [
    day(1, '활기찬 시장과 남산 야경', '남대문시장', '명동', 'N서울타워'),
    day(2, '고풍스러운 궁궐', '경복궁', '북촌 한옥마을', '인사동'),
    day(3, '트렌디한 거리', '망원시장', '연남동 경의선숲길', '홍대 거리'),
  ],
} as unknown as FreeItinerary

/** 써니·뮤조가 직접 가 본 곳이 유료 일정 지시문에 들어가는지 (써니 2026-12-01) */
test('초안이 지나는 동네의 우리 장소만 유료 일정 지시문에 들어간다', () => {
  const p = buildFullPlanPrompt(seoul, draft)
  assert.match(p, /Places our own team goes to/)
  assert.match(p, /명동교자 본점/)
  assert.match(p, /명동교자 2호점/, '줄이 길 때 2호점 안내가 없다')
  // 2026-12-05: 지나지 않는 신사·잠실 가게가 '먹을 곳'에 들어갔다
  assert.doesNotMatch(p, /꿉당/, '지나지 않는 신사의 꿉당이 들어갔다')
  assert.doesNotMatch(p, /몽촌닭갈비/, '지나지 않는 잠실의 몽촌닭갈비가 들어갔다')
  // 지어내지 말고(가격·맛), 대신 예약한다고 하지 말 것
  assert.match(p, /no prices, no ingredients, flavours or menu items of\s+your own/)
  assert.match(p, /never a number/)
  assert.match(p, /Never say we book or arrange/)
})

test('잠실을 지나는 초안이면 몽촌닭갈비가 들어간다', () => {
  const jamsil = { ...draft, days: [day(1, '잠실의 하루', '롯데월드타워', '석촌호수')] } as unknown as FreeItinerary
  assert.deepEqual(curatedFor(seoul, jamsil).map((c) => c.name), ['Mongchon Dakgalbi Jamsil main branch (몽촌닭갈비 잠실본점)'])
})

/** 중국어·일본어 초안에도 찾는다 — 초안은 손님 언어로 쓰여 '신사'·'sinsa'가 안 나온다 (2026-12-06) */
test('중국어·일본어 초안이 신사·잠실을 지나도 찾는다', () => {
  const zh = { ...draft, days: [day(1, '新沙洞林荫道与狎鸥亭', '清潭时尚街', '岛山公园', '新沙洞林荫道')] } as unknown as FreeItinerary
  assert.deepEqual(curatedFor(seoul, zh).map((c) => c.name.match(/\((.+)\)/)?.[1]), ['꿉당 신사점'])
  const ja = { ...draft, days: [day(1, '蚕室で過ごす一日', 'ロッテワールドタワー', '石村湖')] } as unknown as FreeItinerary
  assert.equal(curatedFor(seoul, ja).length, 1)
  assert.match(curatedFor(seoul, ja)[0].name, /몽촌닭갈비/)
  // 이대 쪽 梨花女子大学 은 이화동(대학로)이 아니다
  const ewha = { ...draft, days: [day(1, '新村与梨花女子大学', '梨花女子大学', '新村')] } as unknown as FreeItinerary
  assert.deepEqual(curatedFor(seoul, ewha), [])
})

test('초안이 없으면 손님이 적은 동네로 찾고, 아무 데도 안 맞으면 넣지 않는다', () => {
  assert.equal(curatedFor({ styles: ['Areas: Gangnam/Apgujeong/Sinsa'] }).length, 1)
  assert.equal(curatedSection(seoul), '')
})

test('서울이 아니면, 그리고 무료 초안에는 넣지 않는다', () => {
  assert.equal(curatedSection({ ...seoul, destinations: ['Busan'] }, draft), '')
  assert.doesNotMatch(buildFreeDraftPrompt(seoul), /Places our own team goes to/)
})

test('확인 못 한 말(❓)은 옮기지 않았다 — 꿉당 "직원이 구워 줌"', () => {
  const ggupdang = CURATED.find((c) => c.name.includes('꿉당'))!
  assert.doesNotMatch(ggupdang.facts, /grill(s|ed)? (it )?for you|staff grill/i)
})

test('식단과 부딪히는 재료를 적어 둔다 (돼지고기·고기 육수)', () => {
  for (const c of CURATED.filter((c) => c.kind === 'restaurant')) {
    assert.ok(c.contains?.length, `${c.name} 에 contains 가 없다`)
  }
  assert.match(curatedSection(seoul, draft), /Contains: meat broth, meat dumplings — skip it for anyone/)
})

/**
 * 우리가 가 본 곳과 Claude 가 모은 곳은 지시문에서 따로 나간다 (써니 2026-12-06).
 * 모은 곳을 "우리가 가 봤다"고 쓰면 거짓말이 된다.
 */
test('Claude 가 모은 곳은 "우리가 가 본 곳"과 다른 제목으로, 가 봤다고 말하지 않게 나간다', () => {
  const sinsa = { ...draft, days: [day(1, '가로수길과 압구정', '도산공원', '압구정로데오', '가로수길')] } as unknown as FreeItinerary
  const p = buildFullPlanPrompt(seoul, sinsa)
  const ours = p.indexOf('## Places our own team goes to')
  const theirs = p.indexOf('## Other well-known places on this route (from public sources)')
  assert.ok(ours >= 0 && theirs > ours, '두 목록이 따로, 우리 것이 먼저 나와야 한다')
  // 꿉당은 우리 목록에만, 모은 곳은 모은 목록에만
  assert.ok(p.indexOf('꿉당') > ours && p.indexOf('꿉당') < theirs)
  assert.ok(p.indexOf('도산공원·도산안창호기념관') > theirs)
  assert.match(p, /NOT from our own visits — never say or hint that we have been there/)
  assert.match(p, /use ours first/)
  // 지나지 않는 강남역 호텔은 안 나간다
  assert.doesNotMatch(p, /Toyoko Inn Seoul Gangnam/)
})

test('우리 장소가 없는 동네여도 모은 곳만 나갈 수 있다', () => {
  const cheongdam = { ...draft, days: [day(1, 'K-Star Road와 청담', '청담동', '송은')] } as unknown as FreeItinerary
  assert.deepEqual(curatedFor(seoul, cheongdam), [])
  assert.ok(collectedFor(seoul, cheongdam).length > 0)
  const p = buildFullPlanPrompt(seoul, cheongdam)
  assert.doesNotMatch(p, /## Places our own team goes to/)
  assert.match(p, /## Other well-known places on this route/)
  assert.doesNotMatch(p, /use ours first/)
})

test('모은 곳은 모두 출처가 있고, 병원·의원은 없다', () => {
  for (const c of COLLECTED) {
    assert.ok(c.sources?.length, `${c.name} 에 출처가 없다`)
    assert.match(c.by, /^Claude 수집/)
    assert.doesNotMatch(`${c.name} ${c.facts}`, /clinic|hospital|surgery|dermatolog|cosmetic|병원|의원|피부과|성형/i)
  }
  // 우리 목록과 이름이 겹치지 않는다
  const ours = new Set(CURATED.map((c) => c.name))
  for (const c of COLLECTED) assert.ok(!ours.has(c.name), `${c.name} 이 두 목록에 다 있다`)
})

/**
 * 카카오맵 별점 기준(써니 2026-12-15: 맛집·놀거리 4.0, 숙소 3.8)으로 이미 넣은 곳도 뺐는지.
 * 가게가 저지른 일(노동·폭행)이 보도된 곳은 계속 빠져 있는지도 본다.
 */
test('별점 미달로 뺀 곳과 가게 행실 논란이 있던 곳은 없다', () => {
  const p = buildFullPlanPrompt(seoul, draft)
  const names = COLLECTED.map((c) => c.name).join(' ')
  assert.doesNotMatch(names, /하동관|남산케이블카|조선 팰리스|봉은사|서울스카이/)
  assert.doesNotMatch(p, /Namsan Cable Car/)
  // 팁을 전하는 규칙은 남는다 (다른 곳의 팁에 쓰인다)
  assert.match(p, /give that tip with it in plain words/)
  // N서울타워 2027년 1–3월 휴관이 적혀 있다
  assert.match(p, /closed for renovation from January to March 2027|CLOSED for renovation from January to March 2027/)
  assert.doesNotMatch(names, /London Bagel|런던베이글|Pro Soy|프로간장게장/)
})

/**
 * 가성비 (써니 2026-12-08: "4·5성급만 말고 가성비 좋은 곳도") — 가격대가 지시문에 나가고,
 * 강남·명동마다 budget 숙소가 하나 이상 있는지. 잠실은 2026-12-15 별점 기준(숙소 3.8)으로 로사나호텔(3.5)이 빠진 뒤
 * 기준을 넘는 가성비 숙소를 아직 못 찾아 비어 있다 — 찾으면 잠실 줄을 다시 넣는다.
 */
test('가격대가 지시문에 나가고, 강남·명동마다 가성비 숙소가 있다', () => {
  const p = buildFullPlanPrompt(seoul, draft) // 명동·남산을 지나는 여행
  assert.match(p, /Price band: budget/)
  assert.match(p, /include it among the places to stay/)
  assert.match(p, /Sotetsu Fresa Inn/)
  const budgetStay = (...words: string[]) =>
    COLLECTED.filter((c) => c.kind === 'stay' && c.price === 'budget' && words.some((w) => c.near.includes(w)))
  assert.ok(budgetStay('강남역', '신사').length >= 1, '강남 쪽 가성비 숙소가 없다')
  assert.ok(budgetStay('명동').length >= 1, '명동 가성비 숙소가 없다')
  // 가격대는 정해진 말만
  for (const c of [...CURATED, ...COLLECTED]) {
    if (c.price) assert.match(c.price, /^(free|budget|mid|high)$/)
  }
})
