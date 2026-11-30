// 실행: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CURATED, curatedSection } from './curated-places.ts'
import { buildFreeDraftPrompt, buildFullPlanPrompt } from './prompt.ts'
import type { PlanInput } from './types.ts'

const seoul: PlanInput = {
  destinations: ['Seoul'],
  startDate: '2026-12-14',
  durationDays: 3,
  travelers: 2,
  budgetCurrency: 'KRW',
  styles: [],
  language: 'ko',
}

/** 써니·뮤조가 직접 가 본 곳이 유료 일정 지시문에 들어가는지 (써니 2026-12-01) */
test('서울 유료 일정에는 우리가 가 본 곳이 들어간다', () => {
  const p = buildFullPlanPrompt(seoul)
  assert.match(p, /Places our own team goes to/)
  assert.match(p, /명동교자 본점/)
  assert.match(p, /명동교자 2호점/, '줄이 길 때 2호점 안내가 없다')
  assert.match(p, /꿉당 신사점/)
  // 지어내지 말고, 대신 예약한다고 하지 말 것
  assert.match(p, /do not add awards, prices or claims of your own/)
  assert.match(p, /Never say we book or arrange/)
})

test('서울이 아니면, 그리고 무료 초안에는 넣지 않는다', () => {
  assert.equal(curatedSection({ destinations: ['Busan'] }), '')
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
  assert.match(curatedSection(seoul), /Contains: pork — skip it for anyone/)
})
