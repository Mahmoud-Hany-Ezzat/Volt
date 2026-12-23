import { useEffect } from 'react'
import { useRevalidator } from 'react-router'
import type { Product } from '@/data/types'

/** Loads products added from another tab while a page listing saved products is open. */
export function useLoadMissing(slugs: string[], products: Product[]) {
  const { revalidate } = useRevalidator()
  const isMissing = slugs.some((slug) => !products.some((product) => product.slug === slug))
  useEffect(() => {
    if (isMissing) void revalidate()
  }, [isMissing, revalidate])
}
