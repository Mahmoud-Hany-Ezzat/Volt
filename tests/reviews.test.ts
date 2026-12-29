import assert from 'node:assert/strict'
import { test } from 'node:test'
import { listProducts } from '../src/data/catalog.ts'
import { reviewSummaries } from '../src/data/reviewSummaries.ts'

const products = await listProducts()

test('every product has a review summary in both languages, and no summary is left over', () => {
  assert.deepEqual(Object.keys(reviewSummaries).sort(), products.map(({ slug }) => slug).sort())
  for (const [slug, { liked, disliked }] of Object.entries(reviewSummaries)) {
    for (const text of disliked ? [liked, disliked] : [liked]) {
      assert.match(text.ar, /\p{Script=Arabic}/u, slug)
      assert.ok(text.en.trim(), slug)
      assert.doesNotMatch(text.en, /\p{Script=Arabic}/u, slug)
    }
  }
})

test('a low rating is never hidden by its summary', () => {
  for (const { slug, reviews } of products) {
    if (reviews.some(({ rating }) => rating <= 3)) assert.ok(reviewSummaries[slug]?.disliked, slug)
  }
})
