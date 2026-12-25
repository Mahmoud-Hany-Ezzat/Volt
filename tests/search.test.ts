import assert from 'node:assert/strict'
import { test } from 'node:test'
import { search } from '../src/data/search.ts'

const ids = async (query: string) => (await search(query)).needs.map(({ id }) => id)
const found = async (query: string, removed?: string[]) =>
  (await search(query, removed)).matches.map(({ slug }) => slug)
const priceOf = async (query: string) => {
  const need = (await search(query)).needs.find(({ type }) => type === 'price')
  return need?.type === 'price' ? [need.min, need.max] : undefined
}

test('the home page examples give the same answer in Arabic and English', async () => {
  const pairs = [
    ['موبايل كاميرته حلوة تحت 20 ألف', 'A phone with a great camera under 20,000'],
    ['شاشة 55 بوصة للماتشات', 'A 55-inch TV for watching football'],
    ['لابتوب للجامعة ومونتاج خفيف، تحت 35 ألف', 'a laptop for university and light editing, under 35,000 EGP'],
  ] as const
  for (const [ar, en] of pairs) {
    const [a, b] = [await search(ar), await search(en)]
    assert.ok(a.matches.length > 0, ar)
    assert.deepEqual(a.needs.map(({ id }) => id), b.needs.map(({ id }) => id))
    assert.deepEqual(a.matches, b.matches)
    assert.deepEqual(a.ignored, [], ar)
  }
  const gym = await search('سماعة بلوتوث للجيم')
  assert.deepEqual(gym.matches.map(({ slug }) => slug).sort(), ['apple-airpods-pro-2-usb-c', 'soundcore-liberty-4-nc'])
  assert.deepEqual(await found('Bluetooth earbuds for the gym'), gym.matches.map(({ slug }) => slug))
})

test('budgets are read however they are written', async () => {
  for (const query of ['under 20,000', 'under 20k', 'up to 20000 EGP', 'تحت ٢٠ ألف', 'لحد 20,000 جنيه', 'تحت 20', 'laptop 20000', 'موبايل ب20000', "doesn't cost more than 20000", 'مش أكتر من 20 ألف']) {
    assert.deepEqual(await priceOf(query), [undefined, 20000], query)
  }
  for (const query of ['between 10 and 20k', '10,000 - 20,000', 'من 10 ل 20 ألف', 'from 10k to 20k']) {
    assert.deepEqual(await priceOf(query), [10000, 20000], query)
  }
  assert.deepEqual(await priceOf('phone over 30,000'), [30000, undefined])
})

test('model numbers, sizes and 4K are not read as budgets', async () => {
  for (const query of ['iphone 15', 'rtx 4060', 'rtx 4070', '4k tv', 'tv under 55 inches', '65w charger', 'laptop under 1.5 kg']) {
    assert.equal(await priceOf(query), undefined, query)
  }
})

test('products are found by name in both languages', async () => {
  for (const query of ['iphone 15', 'آيفون 15', 'ايفون ١٥']) assert.deepEqual(await found(query), ['apple-iphone-15-128gb'], query)
  assert.deepEqual(await found('galaxy s24'), ['samsung-galaxy-s24-256gb'])
  assert.deepEqual(await found('sony xm5'), ['sony-wh-1000xm5'])
  assert.deepEqual(await found('rtx 4060'), ['lenovo-loq-15irx9-rtx-4060'])
  assert.deepEqual(await found('ps5'), ['sony-playstation-5-slim-disc-1tb'])
  assert.deepEqual(await found('macbook'), ['apple-macbook-air-13-m3'])
  assert.deepEqual(await found('nothing phone'), ['nothing-phone-2a-128gb'])
})

test('a model we do not have shows the close ones, never as a match', async () => {
  const { matches, close } = await search('iphone 17')
  assert.deepEqual(matches, [])
  assert.deepEqual(close.map(({ product, missing }) => [product.slug, missing.id]), [['apple-iphone-15-128gb', 'words']])
  assert.deepEqual((await search('galaxy s25')).matches, [])
  assert.deepEqual((await search('Xbox Series X')).matches, [])
  assert.deepEqual(await found('Xbox Series S'), ['microsoft-xbox-series-s-512gb'])
})

test('the product wanted is told apart from what it is for', async () => {
  assert.deepEqual(await found('charger for iphone'), ['apple-magsafe-charger-1m'])
  assert.deepEqual(await found('دراع بلايستيشن'), ['sony-dualsense-controller'])
  assert.deepEqual(await ids('laptop with good speakers'), ['category'])
  assert.deepEqual(await ids('laptop 512gb ssd'), ['category', 'storage'])
  assert.deepEqual(await ids('موبايل شاشته كبيرة'), ['category'])
  const { needs, ignored } = await search('laptop charger')
  assert.deepEqual(needs.map(({ id }) => id), ['kind'])
  assert.deepEqual(ignored, ['laptop'])
})

test('memory and storage are told apart', async () => {
  assert.deepEqual(await ids('laptop 16gb ram 512gb'), ['category', 'ram', 'storage'])
  assert.deepEqual(await ids('لابتوب رام 16 جيجا'), ['category', 'ram'])
})

test('what was not understood is reported in the words that were typed', async () => {
  assert.deepEqual((await search('موبايل أحمر')).ignored, ['أحمر'])
  assert.deepEqual(await search('zzz qqq'), { needs: [], matches: [], close: [], ignored: ['zzz', 'qqq'] })
  assert.deepEqual((await search('   ')).needs, [])
})

test('a refusal is never read as a wish', async () => {
  const { needs, ignored } = await search('phone not Samsung')
  assert.deepEqual(needs.map(({ id }) => id), ['category'])
  assert.deepEqual(ignored, ['not Samsung'])
  assert.deepEqual(await ids('سماعة من غير بلوتوث'), ['kind'])
  assert.deepEqual(await ids('موبايل مش غالي'), ['category', 'cheap'])
})

test('removing a need widens the results', async () => {
  const query = 'Samsung phone under 20000'
  assert.deepEqual(await found(query), ['samsung-galaxy-a55-5g-256gb'])
  assert.equal((await found(query, ['brand'])).length, 3)
  assert.equal((await found(query, ['brand', 'price'])).length, 6)
})

test('close products are in stock, miss one need, and stay near the budget', async () => {
  const { matches, close } = await search('laptop for university under 30000')
  assert.deepEqual(matches.map(({ slug }) => slug), ['asus-vivobook-16-x1605va'])
  assert.ok(close.length > 0)
  for (const { product, missing } of close) {
    assert.ok(product.offer.stock > 0 && product.offer.priceEgp <= 34500, product.slug)
    assert.equal(missing.id, 'price')
  }
})

test('a budget below every price shows where prices start', async () => {
  const { matches, close } = await search('laptop under 20000')
  assert.deepEqual(matches, [])
  assert.deepEqual(close.map(({ product, missing }) => [product.slug, missing.id]), [['asus-vivobook-16-x1605va', 'price']])
})

test('sold-out products come last, and "cheap" puts the lowest price first', async () => {
  assert.equal((await found('phone')).at(-1), 'apple-iphone-13-128gb')
  assert.equal((await found('cheap phone'))[0], 'xiaomi-redmi-note-13-256gb')
  assert.equal((await found('أرخص موبايل'))[0], 'xiaomi-redmi-note-13-256gb')
})
