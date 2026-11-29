// 실행: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SEOUL_AREAS, seoulSection, weekdays } from './seoul-picks.ts'
import { buildFreeDraftPrompt } from './prompt.ts'
import type { PlanInput } from './types.ts'

const seoul: PlanInput = {
  destinations: ['Seoul'],
  startDate: '2026-12-01', // 화요일 — 경복궁이 쉬는 날
  durationDays: 3,
  travelers: 2,
  budgetCurrency: 'USD',
  styles: [],
  language: 'en',
}

/**
 * 무료 초안이 외국인이 많이 가는 곳부터 채우는지 지킨다 (써니 2026-11-29).
 * 지시문은 길어서 정리하다 이 부분이 빠지기 쉽다. 빠지면 AI 가 다시 아무 곳이나 고른다.
 */
test('서울 여행이면 무료 초안 지시문에 많이 가는 곳 목록이 들어간다', () => {
  const p = buildFreeDraftPrompt(seoul)
  assert.match(p, /start from where visitors actually go/)
  assert.match(p, /1\. Myeongdong/, '1번이 명동 쪽이 아니다')
  assert.match(p, /2\. Gyeongbokgung/, '2번이 경복궁 쪽이 아니다')
  assert.match(p, /Flow: Namsan|Namsan cable car → N Seoul Tower/, '이어 가는 순서가 없다')
  // 손님이 고른 것이 먼저라는 줄 — 빠지면 데이터가 손님 답을 덮는다
  assert.match(p, /What THEY told us always wins/)
  // 숫자·'뜨는 곳' 같은 데이터 말을 손님 글에 옮겨 적지 말라는 줄
  // (시험 초안이 요약에 "최근 가장 빠르게 뜨는 서울"이라고 적었다 — 2026-11-29)
  assert.match(p, /Never quote them/)
  assert.match(p, /fastest-rising/)
  // 북촌 레드존 10–17시 — 시험 초안의 팁이 "오전 10시 이전에 가라"고 적었다
  assert.match(p, /never suggest going earlier or later, not even in a tip/)
})

test('서울이 아니면 서울 목록을 넣지 않는다', () => {
  const p = buildFreeDraftPrompt({ ...seoul, destinations: ['Busan'] })
  assert.doesNotMatch(p, /start from where visitors actually go/)
  assert.equal(seoulSection({ ...seoul, destinations: ['Jeju'] }), '')
})

test('처음 오는 손님은 1·2번을 꼭 넣고, 다시 오는 손님은 뺀다', () => {
  const first = seoulSection({ ...seoul, visitedBefore: 'First time' })
  assert.match(first, /areas 1 and 2 must both appear/)
  assert.doesNotMatch(first, /leave out areas 1 and 2/)

  const again = seoulSection({ ...seoul, visitedBefore: 'Been before' })
  assert.match(again, /leave out areas 1 and 2/)
  assert.doesNotMatch(again, /must both appear/)

  // 답이 없으면 처음 오는 손님으로 본다
  assert.match(seoulSection(seoul), /new to Seoul \(or did not say\)/)
})

test('하루짜리는 1·2번 둘 다를 요구하지 않는다', () => {
  const one = seoulSection({ ...seoul, durationDays: 1 })
  assert.doesNotMatch(one, /must both appear/)
  assert.match(one, /area 1 or 2/)
})

test('요일은 코드가 센다 — 2026-12-01 은 화요일', () => {
  assert.equal(weekdays('2026-12-01', 3), 'Day 1 Tue, Day 2 Wed, Day 3 Thu')
  assert.match(seoulSection(seoul), /Weekdays of this trip: Day 1 Tue/)
  assert.equal(weekdays('not-a-date', 2), 'unknown')
})

test('동네마다 하루 3곳을 뽑을 만큼 이어 가는 곳이 있다', () => {
  for (const a of SEOUL_AREAS) assert.ok(a.flow.length >= 3, `${a.name} 의 flow 가 3곳보다 적다`)
})
