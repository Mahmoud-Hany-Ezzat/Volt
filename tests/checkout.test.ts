import assert from 'node:assert/strict'
import { test } from 'node:test'
import { orderable, withProducts } from '../src/data/cart.ts'
import { listProducts } from '../src/data/catalog.ts'
import { emptyDetails, findProblems, governorates, readPhone, requiredFields } from '../src/data/checkout.ts'

test('Egyptian mobile numbers are read however they are written', () => {
  for (const typed of ['01012345678', '010 1234 5678', '+20 10 1234 5678', '00201012345678', '٠١٠١٢٣٤٥٦٧٨']) {
    assert.equal(readPhone(typed), '01012345678', typed)
  }
  for (const typed of ['', '0101234567', '010123456789', '01312345678', '0223456789', '1012345678', 'phone']) {
    assert.equal(readPhone(typed), undefined, typed)
  }
})

test('every field but the note is needed', () => {
  assert.deepEqual(findProblems(emptyDetails), [...requiredFields])
  const details = {
    name: 'Test Shopper',
    phone: '01012345678',
    governorate: 'giza',
    area: 'Dokki',
    address: '1 Test Street',
    notes: '',
    payment: 'cash',
  } as const
  assert.deepEqual(findProblems(details), [])
  assert.deepEqual(findProblems({ ...details, area: '   ', phone: '123' }), ['phone', 'area'])
})

test('all 27 governorates are offered once', () => {
  assert.equal(new Set(governorates).size, 27)
})

test('sold-out products are left out of the order', async () => {
  const products = await listProducts()
  const inStock = products.find(({ offer }) => offer.stock > 1)!
  const soldOut = products.find(({ offer }) => offer.stock === 0)!
  const lines = withProducts(
    [
      { slug: soldOut.slug, quantity: 1 },
      { slug: inStock.slug, quantity: 2 },
      { slug: 'gone', quantity: 1 },
    ],
    products,
  )
  assert.equal(lines.length, 2)
  assert.deepEqual(orderable(lines), {
    lines: [{ product: inStock, quantity: 2 }],
    total: inStock.offer.priceEgp * 2,
  })
})
