import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseWishlist, withSaved } from '../src/data/wishlist.ts'

test('the newest saved product comes first, once, and can be taken out', () => {
  let list = withSaved([], 'phone', true)
  list = withSaved(list, 'charger', true)
  assert.deepEqual(list, ['charger', 'phone'])
  assert.deepEqual(withSaved(list, 'phone', true), ['phone', 'charger'])
  assert.deepEqual(withSaved(list, 'charger', false), ['phone'])
})

test('a damaged saved wishlist never breaks the page', () => {
  for (const saved of [null, '', 'not json', '{}', 'null', '[null]']) {
    assert.deepEqual(parseWishlist(saved), [], String(saved))
  }
  assert.deepEqual(parseWishlist('["a",4,"b","a",{"slug":"c"}]'), ['a', 'b'])
})
