// 실행: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CURATED, curatedFor, curatedSection } from './curated-places.ts'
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
