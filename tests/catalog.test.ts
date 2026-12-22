import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getAlternatives, getFilterOptions, getProduct, getProducts, getRating, listProducts } from '../src/data/catalog.ts'
import { categorySlugs } from '../src/data/types.ts'

const all = await listProducts()
const slugs = (products: { slug: string }[]) => products.map((product) => product.slug)

test('there are six products in each category', async () => {
  for (const category of categorySlugs) {
    assert.equal((await listProducts({ category })).length, 6, category)
  }
  assert.equal(all.length, 36)
})

test('slugs are unique and safe in a URL', () => {
  assert.equal(new Set(slugs(all)).size, all.length)
  for (const slug of slugs(all)) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/)
})

test('every product has its text in Arabic and English', () => {
  for (const { slug, name, description, goodToKnow } of all) {
    for (const text of [name, description, goodToKnow]) {
      assert.ok(text.en.trim(), slug)
      assert.match(text.ar, /\p{Script=Arabic}/u, slug)
      assert.doesNotMatch(text.en, /\p{Script=Arabic}/u, slug)
    }
  }
})

test('prices, stock and reviews are marked as demo', () => {
  for (const { slug, offer, reviews } of all) {
    assert.ok(offer.isDemo && offer.priceEgp > 0 && offer.stock >= 0, slug)
    assert.ok(reviews.length > 0 && reviews.every((review) => review.isDemo), slug)
  }
})

test('specs are positive numbers and name their source', () => {
  for (const { slug, specs, specSources } of all) {
    assert.ok(specSources.length > 0 && specSources.every((url) => url.startsWith('https://')), slug)
    for (const [name, value] of Object.entries(specs)) {
      if (typeof value === 'number') assert.ok(value > 0, `${slug}: ${name}`)
    }
  }
})

test('getProduct finds a product by slug', async () => {
  const product = await getProduct('apple-iphone-15-128gb')
  assert.equal(product?.brand, 'Apple')
  assert.equal(await getProduct('no-such-product'), undefined)
})

test('getProducts keeps the requested order and skips unknown slugs', async () => {
  const wanted = ['jbl-flip-6', 'no-such-product', 'apple-iphone-15-128gb']
  assert.deepEqual(slugs(await getProducts(wanted)), ['jbl-flip-6', 'apple-iphone-15-128gb'])
})

test('filters combine', async () => {
  const found = await listProducts({
    category: 'laptops',
    filters: { useCases: ['university', 'video-editing'], price: { max: 35000 }, specs: { ramGb: { min: 16 } } },
  })
  assert.deepEqual(slugs(found), ['lenovo-ideapad-slim-5-14irl8'])
})

test('a range filter includes both ends', async () => {
  const found = await listProducts({ category: 'tvs', filters: { specs: { displayInches: { min: 65, max: 65 } } } })
  assert.deepEqual(slugs(found), ['samsung-qn90d-65'])
})

test('a spec filter leaves out products whose spec is unknown', async () => {
  const phones = await listProducts({ category: 'phones', filters: { specs: { ramGb: { min: 1 } } } })
  assert.equal(phones.length, 4)
  assert.ok(phones.every((phone) => phone.brand !== 'Apple'))
})

test('brand, stock and rating filters work', async () => {
  const found = await listProducts({ filters: { brands: ['Apple', 'Sony'], inStock: true, minRating: 4.5 } })
  assert.ok(found.length > 0)
  for (const product of found) {
    assert.ok(['Apple', 'Sony'].includes(product.brand) && product.offer.stock > 0)
    assert.ok(getRating(product)!.average >= 4.5)
  }
})

test('kinds split mixed categories and stay empty elsewhere', async () => {
  const found = await listProducts({ category: 'audio', filters: { kinds: ['speaker', 'on-ear'] } })
  assert.deepEqual(slugs(found), ['sony-wh-ch520', 'jbl-flip-6'])
  assert.deepEqual((await getFilterOptions('audio'))?.kinds, ['earbuds', 'on-ear', 'over-ear', 'speaker'])
  assert.deepEqual((await getFilterOptions('tvs'))?.kinds, [])
})

test('alternatives are in stock, the same type, and closest in price first', async () => {
  const iphone13 = await getProduct('apple-iphone-13-128gb')
  assert.deepEqual(slugs(await getAlternatives(iphone13!)), [
    'samsung-galaxy-s24-256gb',
    'samsung-galaxy-a55-5g-256gb',
    'nothing-phone-2a-128gb',
  ])
  // The only controller has nothing of its type to compare with.
  assert.deepEqual(await getAlternatives((await getProduct('sony-dualsense-controller'))!), [])
})

test('sorting works and does not reorder the catalogue', async () => {
  const before = slugs(await listProducts())
  const prices = (await listProducts({ sort: 'price-asc' })).map((product) => product.offer.priceEgp)
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b))
  const down = (await listProducts({ sort: 'price-desc' })).map((product) => product.offer.priceEgp)
  assert.deepEqual(down, [...prices].reverse())
  const ratings = (await listProducts({ sort: 'rating' })).map((product) => getRating(product)!.average)
  assert.deepEqual(ratings, [...ratings].sort((a, b) => b - a))
  assert.deepEqual(slugs(await listProducts()), before)
})

test('sold-out products come last by default', async () => {
  const phones = await listProducts({ category: 'phones' })
  assert.equal(phones.at(-1)?.slug, 'apple-iphone-13-128gb')
})

test('filter options cover the category', async () => {
  const options = await getFilterOptions('phones')
  assert.deepEqual(options?.brands, ['Apple', 'Nothing', 'Samsung', 'Xiaomi'])
  assert.deepEqual(options?.price, { min: 9799, max: 41999 })
})
