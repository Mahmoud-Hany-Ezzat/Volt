import type { LoaderFunctionArgs } from 'react-router'
import { getProducts, listProducts } from '@/data/catalog'

/** The URL parameter holding the picked products, on this page and on category pages. */
export const PICK = 'p'
/** Three columns still fit on a phone. */
export const MAX_PICKS = 3

/** The query string for comparing these products. */
export function compareSearch(slugs: string[]): string {
  return new URLSearchParams(slugs.map((slug): [string, string] => [PICK, slug])).toString()
}

/** Picked products, all from the first one's category, and the others that could join them. */
export async function loadCompare({ request }: LoaderFunctionArgs) {
  const slugs = [...new Set(new URL(request.url).searchParams.getAll(PICK))]
  const found = await getProducts(slugs)
  const category = found[0]?.category
  const products = found.filter((product) => product.category === category).slice(0, MAX_PICKS)
  const others = category ? (await listProducts({ category })).filter((product) => !products.includes(product)) : []
  return { products, others }
}
