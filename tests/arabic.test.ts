import assert from 'node:assert/strict'
import { test } from 'node:test'
import { listProducts } from '../src/data/catalog.ts'
import { reviewSummaries } from '../src/data/reviewSummaries.ts'
import { strings } from '../src/i18n/strings.ts'

/** An English word, a comma, then a number or another English word: these swap places on screen. */
const swaps = /[A-Za-z][A-Za-z0-9 .+-]*[)"»]*[،؛]\s*["(«]*[A-Za-z0-9{]/

test('Arabic text keeps English words and numbers in reading order', async () => {
  assert.match('هاب 341 USB-C، 7 في 1', swaps)
  assert.match('شاومي TV A 2025، 43 بوصة', swaps)
  const products = await listProducts()
  const texts = [
    ...products.flatMap(({ name, description, goodToKnow }) => [name.ar, description.ar, goodToKnow.ar]),
    ...products.flatMap(({ reviews }) => reviews.filter(({ lang }) => lang === 'ar').map(({ text }) => text)),
    ...Object.values(reviewSummaries).flatMap(({ liked, disliked }) => [liked.ar, disliked?.ar ?? '']),
    ...Object.values(strings.ar),
    ['HDMI', 'USB-C', '65W'].join(strings.ar['list.comma']),
  ]
  for (const text of texts) assert.doesNotMatch(text, swaps, text)
})
