import { useT } from '@/i18n/locale'

const LOW_STOCK = 5

/** How many are left, in words. */
export function Stock({ count }: { count: number }) {
  const t = useT()
  if (count === 0) return t('product.soldOut')
  return count <= LOW_STOCK ? t('product.lowStock', { n: count }) : t('product.inStock')
}
