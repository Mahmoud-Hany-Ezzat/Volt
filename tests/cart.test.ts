import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseCart, withQuantity } from '../src/data/cart.ts'

test('a product is added last, updated in place, and removed at zero', () => {
  let cart = withQuantity([], 'phone', 1)
  cart = withQuantity(cart, 'charger', 1)
  cart = withQuantity(cart, 'phone', 3)
  assert.deepEqual(cart, [
    { slug: 'phone', quantity: 3 },
    { slug: 'charger', quantity: 1 },
  ])
  assert.deepEqual(withQuantity(cart, 'phone', 0), [{ slug: 'charger', quantity: 1 }])
})

test('a damaged saved cart never breaks the page', () => {
  for (const saved of [null, '', 'not json', '{}', 'null', '[null]']) {
    assert.deepEqual(parseCart(saved), [], String(saved))
  }
  assert.deepEqual(
    parseCart('[{"slug":"a","quantity":2},{"slug":"b","quantity":-1},{"slug":"c","quantity":1.5},{"slug":4,"quantity":1}]'),
    [{ slug: 'a', quantity: 2 }],
  )
})
