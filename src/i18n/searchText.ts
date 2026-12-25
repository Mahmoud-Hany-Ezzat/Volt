import type { Need } from '@/data/search'
import type { Product, UseCase } from '@/data/types'
import { formatPrice, type Translate } from './locale'
import { allSpecs, formatters, platformNames } from './productSpecs'
import type { Locale, StringKey } from './strings'

/** A need as the shopper would say it: "Up to EGP 20,000", "Photography". */
export function needLabel(need: Need, t: Translate, locale: Locale): string {
  switch (need.type) {
    case 'category':
      return need.categories.map((category) => t(`category.${category}`)).join(t('search.or'))
    case 'kind': {
      if (need.kinds.includes('earbuds') && need.kinds.includes('over-ear')) return t('search.headphones')
      // "Charger" covers wireless ones too, so the first name is enough.
      const names = need.kinds.includes('charger') ? need.kinds.filter((kind) => kind !== 'wireless-charger') : need.kinds
      return names.map((kind) => t(`kind.${kind}`)).join(t('search.or'))
    }
    case 'brand':
      return need.brands.join(t('search.or'))
    case 'platform':
      return t('search.worksWith', { name: platformNames[need.platform] })
    case 'price': {
      const [min, max] = [need.min, need.max].map((amount) => (amount === undefined ? '' : formatPrice(amount, locale)))
      return t(min && max ? 'search.priceRange' : max ? 'search.priceMax' : 'search.priceMin', { min: min!, max: max! })
    }
    case 'use':
      return t(`use.${need.useCase}`)
    case 'feature':
      return t(`feature.${need.feature}`)
    case 'measure': {
      const value = measureText(need, t)
      return need.op === 'about' ? value : t(`search.${need.op}`, { value })
    }
    case 'words':
      return need.text
    case 'cheap':
      return t('search.cheap')
  }
}

function measureText({ measure, value }: Need & { type: 'measure' }, t: Translate): string {
  const { unit, storage } = formatters(t)
  switch (measure) {
    case 'inches':
      return unit('unit.inches', value)!
    case 'ram':
      return t('search.ram', { value: unit('unit.gb', value)! })
    case 'storage':
      return t('search.storage', { value: storage(value)! })
    case 'hz':
      return unit('unit.hz', value)!
    case 'watts':
      return t('search.watts', { value: unit('unit.watts', value)! })
    case 'mah':
      return unit('unit.mah', value)!
    case 'mp':
      return t('search.camera', { value: unit('unit.mp', value)! })
    case 'kg':
      return unit('unit.kg', value)!
  }
}

/** The specs that back up a use, most telling first. The first one the product has is shown. */
const evidence: Partial<Record<UseCase, StringKey[]>> = {
  football: ['spec.refresh', 'spec.vrr'],
  gaming: ['spec.gpu', 'spec.vrr', 'spec.refresh', 'spec.maxFps', 'spec.dpi'],
  gym: ['spec.ingress'],
  movies: ['spec.panel'],
  photography: ['spec.camera'],
  travel: ['spec.weight', 'spec.weightBud', 'spec.capacity'],
  'video-editing': ['spec.ram', 'spec.readSpeed'],
}

/** A use with the spec behind it: "Photography (Camera: 50MP)". */
export function evidenceFor(product: Product, useCase: UseCase, t: Translate): string {
  const specs = new Map(allSpecs(product, t).map(({ label, value }) => [label, value]))
  const label = evidence[useCase]?.find((key) => specs.has(key))
  const use = t(`use.${useCase}`)
  return label ? `${use} (${t(label)}: ${specs.get(label)})` : use
}

/** Why the product fits, from catalogue facts only. Needs the band already answers, such as the brand, are left out. */
export function reasons(product: Product, needs: Need[], t: Translate, locale: Locale): string[] {
  return needs.flatMap((need) => {
    if (need.type === 'use') return evidenceFor(product, need.useCase, t)
    if (need.type === 'price' && need.max !== undefined && need.max > product.offer.priceEgp) {
      return t('search.underBudget', { amount: formatPrice(need.max - product.offer.priceEgp, locale) })
    }
    if (need.type === 'platform' && product.category !== 'phones' && product.category !== 'laptops') {
      return needLabel(need, t, locale)
    }
    return need.type === 'feature' ? needLabel(need, t, locale) : []
  })
}

/** What a close product is missing. "We couldn't confirm" is kept apart from "no". */
export function missingText(product: Product, need: Need, isKnown: boolean, t: Translate, locale: Locale): string {
  if (need.type === 'price' && need.max !== undefined) {
    return t('search.overBudget', { amount: formatPrice(product.offer.priceEgp - need.max, locale) })
  }
  if (need.type === 'use') return t('search.notFor', { use: t(`use.${need.useCase}`) })
  return t(isKnown ? 'search.lacks' : 'search.unconfirmed', { need: needLabel(need, t, locale) })
}
