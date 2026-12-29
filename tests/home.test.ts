import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getKind, getPicksForUse } from '../src/data/catalog.ts'
import { search } from '../src/data/search.ts'
import { strings } from '../src/i18n/strings.ts'
import { homeUses } from '../src/data/homeUses.ts'

const groups = await Promise.all(homeUses.map(async (useCase) => ({ useCase, picks: await getPicksForUse(useCase) })))

test('home shows three in-stock products for each use, and none twice', () => {
  for (const { useCase, picks } of groups) {
    assert.equal(picks.length, 3, useCase)
    assert.ok(picks.every(({ offer, useCases }) => offer.stock > 0 && useCases.includes(useCase)), useCase)
  }
  const slugs = groups.flatMap(({ picks }) => picks.map(({ slug }) => slug))
  assert.equal(new Set(slugs).size, slugs.length)
})

test('a group mixes types when it can', async () => {
  for (const useCase of ['university', 'gaming', 'travel'] as const) {
    const types = (await getPicksForUse(useCase)).map((product) => getKind(product) ?? product.category)
    assert.equal(new Set(types).size, 3, useCase)
  }
})

test('"see all" searches for the use, in both languages', async () => {
  for (const { useCase, picks } of groups) {
    for (const locale of ['ar', 'en'] as const) {
      const { needs, matches } = await search(strings[locale][`home.for.${useCase}`])
      assert.deepEqual(needs.map(({ id }) => id), [`use:${useCase}`], `${locale} ${useCase}`)
      assert.ok(picks.every(({ slug }) => matches.some((match) => match.slug === slug)), useCase)
    }
  }
})
