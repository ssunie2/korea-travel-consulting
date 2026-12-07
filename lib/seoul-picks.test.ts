// 실행: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SEOUL_AREAS, clashNote, closedClashes, closedLines, pickedAreas, seoulSection, weekdays } from './seoul-picks.ts'
import { buildFreeDraftPrompt } from './prompt.ts'
import type { FreeItinerary, PlanInput } from './types.ts'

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

/**
 * 쉬는 날 — 써니가 2026-11-29 만든 초안(12월 14일 월요일 출발, 4일)이 **화요일에 경복궁**을 넣었다.
 * 요일 목록만으로는 안 지켜져서 날마다 닫는 곳을 적고, 만든 뒤에도 코드로 본다.
 */
test('이 여행에서 닫는 날을 날마다 적는다 — 12월 14일(월) 출발 4일', () => {
  const lines = closedLines({ startDate: '2026-12-14', durationDays: 4 })
  assert.match(lines, /Day 1 \(Mon\): Changdeokgung Palace and Changgyeonggung Palace are CLOSED/)
  assert.match(lines, /Day 2 \(Tue\): Gyeongbokgung Palace is CLOSED\. Do not put it on Day 2\./)
  assert.doesNotMatch(lines, /Day 3/)
  // 지시문에도 들어간다
  assert.match(seoulSection({ ...seoul, startDate: '2026-12-14', durationDays: 4 }), /Closed on this trip/)
  // 닫는 날이 없는 여행이면 줄이 없다 (수·목·금)
  assert.equal(closedLines({ startDate: '2026-12-16', durationDays: 3 }), '')
})

test('만든 초안에서 쉬는 날의 궁궐을 찾는다 (네 언어 이름)', () => {
  const day = (dayNumber: number, ...names: string[]) => ({ dayNumber, theme: '', activities: names.map((name) => ({ time: '', name, note: '' })) })
  const draft = { days: [day(1, '남대문 시장', '명동 거리', 'N서울타워'), day(2, '경복궁', '북촌 한옥마을', '인사동')] } as unknown as FreeItinerary
  const input = { startDate: '2026-12-14', destinations: ['Seoul'] }
  assert.deepEqual(closedClashes(draft, input), [{ dayNumber: 2, place: 'Gyeongbokgung Palace', weekday: 'Tue' }])

  const en = { days: [day(1, 'Changdeokgung Palace')] } as unknown as FreeItinerary
  assert.equal(closedClashes(en, input)[0].place, 'Changdeokgung Palace')
  const ja = { days: [day(2, '景福宮')] } as unknown as FreeItinerary
  assert.equal(closedClashes(ja, input).length, 1)

  // 여는 날이면 괜찮다 — 경복궁 수요일
  const ok = { days: [day(3, '경복궁')] } as unknown as FreeItinerary
  assert.deepEqual(closedClashes(ok, input), [])
  // 서울이 아니면 보지 않는다
  assert.deepEqual(closedClashes(draft, { ...input, destinations: ['Busan'] }), [])
})

/**
 * N서울타워 2027년 1~3월 리뉴얼 휴관 (YTN 2026-12-03 발표). 요일 쉬는 날처럼 날마다 적고, 만든 뒤에도 본다.
 * 3월 30일 출발 4일이면 앞 이틀만 닫힘 — 날짜 경계를 코드가 세는지 본다.
 */
test('서울타워 휴관(2027년 1~3월)을 날짜로 적고, 만든 초안에서도 찾는다', () => {
  const lines = closedLines({ startDate: '2027-03-30', durationDays: 4 })
  assert.match(lines, /Day 1 \(Tue\): N Seoul Tower is CLOSED — under renovation/)
  assert.match(lines, /Day 2 \(Wed\): N Seoul Tower is CLOSED/)
  assert.doesNotMatch(lines, /Day 3 \(Thu\): N Seoul Tower/)
  // 휴관 전(12월 말)에는 줄이 없다
  assert.doesNotMatch(closedLines({ startDate: '2026-12-28', durationDays: 4 }), /Seoul Tower/)

  const day = (dayNumber: number, ...names: string[]) => ({ dayNumber, theme: '', activities: names.map((name) => ({ time: '', name, note: '' })) })
  const input = { startDate: '2027-01-14', destinations: ['Seoul'] } // 목요일
  const draft = { days: [day(1, '남대문 시장', '명동 거리', 'N서울타워 야경')] } as unknown as FreeItinerary
  assert.deepEqual(closedClashes(draft, input), [{ dayNumber: 1, place: 'N Seoul Tower', weekday: 'Thu', renovation: true }])
  assert.equal(closedClashes({ days: [day(1, '首尔塔')] } as unknown as FreeItinerary, input).length, 1)
  // 아래층 플라자 식당·카페는 연다 — 걸지 않는다
  assert.deepEqual(closedClashes({ days: [day(1, 'Seoul Tower Plaza café')] } as unknown as FreeItinerary, input), [])
  // 다시 만들 때의 말은 '다른 날로 옮겨라'가 아니라 '근처 다른 곳으로 바꿔라'
  assert.match(clashNote(closedClashes(draft, input)), /closed for renovation[\s\S]*replace it with an open place nearby/)
})

/**
 * 사고·바가지·긴 줄이 보도된 곳은 빼지 않고 팁으로 알려 준다 (써니 2026-12-07).
 */
test('케이블카·광장시장은 빼지 않고 주의·팁이 같이 간다', () => {
  const p = seoulSection(seoul)
  assert.match(p, /Namsan cable car → N Seoul Tower/)
  assert.match(p, /Tips: the Namsan cable car stops in strong wind/)
  assert.match(p, /Gwangjang Market/)
  assert.match(p, /Tips: at Gwangjang Market check the price and the portion.*carry cash/)
  assert.match(p, /never name or blame a particular shop or stall/)
})

/**
 * 고른 동네가 날보다 적으면 **남는 날은 고른 동네 근처로만** (써니 2026-11-29 결정).
 * 그 전에는 많이 가는 순으로 채워서, 고르지 않은 성수·용산이 초안에 들어갔다.
 */
test('고른 동네가 있으면 남는 날은 그 근처로만 채운다', () => {
  const s = seoulSection({ ...seoul, durationDays: 4, visitedBefore: 'First time',
    styles: ['Plan: rough outline, key spots only', 'Areas: Gwanghwamun/Gyeongbokgung, Myeongdong/Namsan'] })
  assert.match(s, /They picked these areas: Gwanghwamun\/Gyeongbokgung, Myeongdong\/Namsan/)
  // 광화문(2번)·명동(1번) 근처: 용산(6)·동대문(8) — 많이 가는 순
  assert.match(s, /in this order: 6\. Yongsan[^;]*; 8\. Dongdaemun/)
  assert.doesNotMatch(s, /in this order:[^\n]*Seongsu/, '고르지 않은 성수가 근처 목록에 있다')
  assert.match(s, /Never add an area that is not in their picks or this nearby list/)
  // 고른 게 있으면 '1·2번 꼭'을 강제하지 않는다 — 손님이 고른 것을 밀어낼 수 있다
  assert.doesNotMatch(s, /must both appear/)
  assert.doesNotMatch(s, /fill whatever they left open/)
})

test('다시 오는 손님은 근처라도 명동·경복궁 쪽을 뒤로 미룬다', () => {
  const s = seoulSection({ ...seoul, visitedBefore: 'Been before', styles: ['Areas: Dongdaemun/DDP'] })
  assert.match(s, /in this order: 7\. Seongsu[^;]*; 1\. Myeongdong[^;]*; 2\. Gyeongbokgung/)
})

test("'잘 모르겠어요'면 고른 동네가 없는 것으로 본다", () => {
  assert.deepEqual(pickedAreas(['Areas: please suggest']), [])
  assert.deepEqual(pickedAreas(['Areas: Bukchon, Hongdae', 'Areas: Seongsu']), ['Bukchon', 'Hongdae', 'Seongsu'])
  assert.match(seoulSection({ ...seoul, styles: ['Areas: please suggest'] }), /areas 1 and 2 must both appear/)
})

/**
 * 강남을 고르면 신사·압구정·청담(5번)이 그 동네가 된다 (써니 2026-12-06).
 * 그 전에는 강남을 덮는 동네가 없어서(covers: []) 강남을 골라도 근처(코엑스·용산·성수)로만 채웠다.
 */
test('강남을 고르면 신사·압구정·청담 동네로 짜고, 남는 날은 그 근처로', () => {
  const s = seoulSection({ ...seoul, durationDays: 3, visitedBefore: 'First time', styles: ['Areas: Gangnam/Apgujeong/Sinsa'] })
  assert.match(s, /5\. Sinsa · Apgujeong · Cheongdam\n {3}Why:/)
  assert.match(s, /Flow: Cheongdam fashion street → Dosan Park and Apgujeong Rodeo → Garosu-gil in Sinsa-dong/)
  assert.match(s, /in this order: 4\. Bongeunsa[^;]*; 6\. Yongsan[^;]*; 7\. Seongsu/)
  assert.doesNotMatch(s, /in this order:[^\n]*5\. Sinsa/, '고른 동네가 근처 목록에 또 나온다')
})

/** 동네 목록에는 병원·시술 이야기가 들어가지 않는다 — 규칙 3장 1번(의료) */
test('서울 지시문에 병원·시술 말이 없다', () => {
  const s = seoulSection({ ...seoul, styles: ['Areas: Gangnam/Apgujeong/Sinsa'] })
  assert.doesNotMatch(s, /clinic|hospital|surgery|surgical|dermatolog|cosmetic|procedure|medical|병원|피부과|성형/i)
})
