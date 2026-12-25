import assert from 'node:assert/strict'
import { test } from 'node:test'
import { askAdvisor, type Answer } from '../src/data/advisor.ts'

const XM5 = 'sony-wh-1000xm5'
const A55 = 'samsung-galaxy-a55-5g-256gb'

async function ask(question: string, onScreen: string[] = [], last?: Answer) {
  return askAdvisor(question, { onScreen, last })
}
/** The product an answer is about, and its facts in short. */
async function facts(question: string, onScreen: string[] = [], last?: Answer) {
  const answer = await ask(question, onScreen, last)
  assert.equal(answer.type, 'product', question)
  if (answer.type !== 'product') return []
  return [
    answer.product.slug,
    ...answer.facts.map((fact) =>
      fact.type === 'need' ? `${fact.need.id}=${fact.answer}` : fact.type === 'spec' ? fact.topic : fact.type,
    ),
  ]
}

test('"it" is the product on screen, in both languages', async () => {
  for (const question of ['What do the reviews say?', 'التقييمات بتقول إيه؟']) {
    assert.deepEqual(await facts(question, [XM5]), [XM5, 'reviews'], question)
  }
  for (const question of ['Is it good for travel?', 'ينفع للسفر؟']) {
    assert.deepEqual(await facts(question, [XM5]), [XM5, 'use:travel=true'], question)
  }
  assert.deepEqual(await facts('بطاريته بتقعد قد إيه؟', [XM5]), [XM5, 'battery'])
})

test('what the catalogue does not say is never turned into a yes or a no', async () => {
  for (const question of ['Does it work with PS5?', 'هل بيشتغل مع PS5؟']) {
    assert.deepEqual(await facts(question, [XM5]), [XM5, 'platform:ps5=undefined', 'catch'], question)
  }
  assert.deepEqual(await facts('does it work with a mac?', [A55]), [A55, 'platform:macos=undefined', 'catch'])
})

test('a product can be named from any page', async () => {
  assert.deepEqual(await facts('tell me about the ps5'), ['sony-playstation-5-slim-disc-1tb', 'summary', 'catch'])
  assert.deepEqual(await facts('هل آيفون 15 فيه شحن لاسلكي', [XM5]), [
    'apple-iphone-15-128gb',
    'feature:wireless-charging=true',
  ])
})

test('questions about buying are answered from the policies', async () => {
  for (const [question, topics] of [
    ['how long is the warranty?', ['warranty']],
    ['التوصيل بكام؟', ['delivery']],
    ['can I return it', ['returns']],
    ['فيه تقسيط؟', ['payment']],
    ['can I pay cash on delivery?', ['payment']],
    ['is there a warranty and free delivery?', ['delivery', 'warranty']],
  ] as const) {
    assert.deepEqual(await ask(question, [XM5]), { type: 'policy', topics }, question)
  }
})

test('two products named or on screen are compared', async () => {
  const pair = ['samsung-galaxy-s24-256gb', 'apple-iphone-15-128gb']
  for (const [question, onScreen] of [
    ['s24 vs iphone 15', []],
    ['جالاكسي S24 ولا آيفون 15', []],
    ['Which one should I pick?', pair],
  ] as const) {
    const answer = await ask(question, [...onScreen])
    assert.ok(answer.type === 'compare', question)
    assert.deepEqual(answer.products.map(({ slug }) => slug), pair, question)
  }
})

test('cheaper options cost less and are in stock', async () => {
  for (const question of ['Is there a cheaper one?', 'فيه أرخص منه؟']) {
    const answer = await ask(question, ['apple-iphone-15-128gb'])
    assert.ok(answer.type === 'others' && answer.cheaper && answer.sameType && answer.others.length > 0, question)
    assert.ok(answer.others.every(({ offer }) => offer.stock > 0 && offer.priceEgp < 41999))
  }
  // The only over-ear pair: earbuds are offered, and marked as a different type.
  const answer = await ask('cheaper?', [XM5])
  assert.ok(answer.type === 'others' && !answer.sameType && answer.others.every(({ category }) => category === 'audio'))
})

test('a follow-up adds to the question before it, and a new budget replaces the old one', async () => {
  const first = await ask('laptop under 40000')
  const second = await ask('and for gaming?', [], first)
  assert.ok(second.type === 'picks')
  assert.deepEqual(second.matches.map(({ slug }) => slug), ['hp-victus-15-fa1034nia'])
  const third = await ask('up to 70000', [], second)
  assert.ok(third.type === 'picks' && third.matches.length === 2)
})

test('asking for another type of product leaves the one on screen', async () => {
  const answer = await ask('عايز لابتوب للجامعة', [XM5])
  assert.ok(answer.type === 'picks' && answer.matches.every(({ category }) => category === 'laptops'))
})

test('"شاشة" is a TV on a headphones page and part of the phone on a phone page', async () => {
  const answer = await ask('شاشة 55 بوصة للماتشات', [XM5])
  assert.ok(answer.type === 'picks' && answer.matches.every(({ category }) => category === 'tvs'))
  assert.deepEqual(await facts('الشاشة كام بوصة؟', [A55]), [A55, 'screen'])
})

test('it says so when it does not understand', async () => {
  assert.deepEqual(await ask('why is the sky blue?', [XM5]), { type: 'unknown' })
  assert.deepEqual(await ask('hello'), { type: 'unknown' })
})
