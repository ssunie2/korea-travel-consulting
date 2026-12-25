// 실행: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fixEstimate, fixSlipText, fixSlips } from './slips.ts'

test('입는 한옥은 한복으로 — 실제로 AI 가 쓴 문장들', () => {
  assert.equal(
    fixSlipText('Wear a traditional hanok costume to enter the palace grounds completely free.'),
    'Wear a traditional hanbok costume to enter the palace grounds completely free.',
  )
  assert.equal(fixSlipText('Rent traditional hanok attire for free entry to the royal palace.'), 'Rent traditional hanbok attire for free entry to the royal palace.')
  assert.equal(fixSlipText('Wear a traditional hanok costume for free admission'), 'Wear a traditional hanbok costume for free admission')
  assert.equal(fixSlipText('Hanok rentals near the gate'), 'Hanbok rentals near the gate')
  assert.equal(fixSlipText('wearing a hanok gets you in free'), 'wearing a hanbok gets you in free')
  assert.equal(fixSlipText('한옥을 입고 가면 무료예요'), '한복을 입고 가면 무료예요')
})

test('집으로서의 한옥은 그대로', () => {
  for (const s of [
    'Bukchon Hanok Village',
    'Stay one night in a hanok guesthouse.',
    'Walk past rows of hanok houses with tiled roofs.',
    '북촌 한옥마을을 걸어요',
    '한옥에서 하룻밤',
  ]) assert.equal(fixSlipText(s), s)
})

test('초안 전체 모양은 그대로, 글자만 고친다', () => {
  const draft = { tripTitle: 'Seoul', days: [{ activities: [{ note: 'wear hanok attire' }] }], travelers: 1, tip: null }
  assert.deepEqual(fixSlips(draft), { tripTitle: 'Seoul', days: [{ activities: [{ note: 'wear hanbok attire' }] }], travelers: 1, tip: null })
})

test('예상 총액이 영어로 나오면 초안 언어로 — 써니 초안 2026-11-30', () => {
  assert.equal(fixEstimate('30,000 JPY per person · 60,000 JPY for 2', 'ko'), '1인 30,000 JPY · 2명 60,000 JPY')
  assert.equal(fixEstimate('450,000 KRW per person · 900,000 KRW for 2', 'ko'), '1인 450,000원 · 2명 900,000원')
  assert.equal(fixEstimate('about 320 USD per person', 'ko'), '1인 약 320 USD')
  assert.equal(fixEstimate('about 320 USD per person', 'ja'), '1人あたり 約320 USD')
  assert.equal(fixEstimate('320 EUR per person · 960 EUR for 3', 'zh'), '每人 320 EUR · 3人共 960 EUR')
  assert.equal(fixEstimate('$240 per person · $480 for 2 people', 'ko'), '1인 $240 · 2명 $480')
})

test('예상 총액: 영어 초안·이미 맞는 글·꼴이 다른 글은 그대로', () => {
  assert.equal(fixEstimate('30,000 JPY per person · 60,000 JPY for 2', 'en'), '30,000 JPY per person · 60,000 JPY for 2')
  assert.equal(fixEstimate('1인 30,000 JPY · 2명 60,000 JPY', 'ko'), '1인 30,000 JPY · 2명 60,000 JPY')
  assert.equal(fixEstimate('Roughly 30,000 JPY each, depending on shopping', 'ko'), 'Roughly 30,000 JPY each, depending on shopping')
  assert.equal(fixEstimate('30,000 JPY per person', null), '30,000 JPY per person')
})
