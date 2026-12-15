import type { StringKey } from '@/i18n/strings'

export interface Category {
  slug: string
  label: StringKey
}

export const categories: Category[] = [
  { slug: 'phones', label: 'category.phones' },
  { slug: 'laptops', label: 'category.laptops' },
  { slug: 'tvs', label: 'category.tvs' },
  { slug: 'audio', label: 'category.audio' },
  { slug: 'gaming', label: 'category.gaming' },
  { slug: 'accessories', label: 'category.accessories' },
]
