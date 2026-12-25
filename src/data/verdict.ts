import type { Product, UseCase } from './types.ts'

export interface Verdict {
  cheapest: Product
  /** How much less it costs than the next one. Zero when they cost the same. */
  saving: number
  /** Products that suit something none of the others do. */
  picks: { product: Product; uses: UseCase[] }[]
}

/** What the data itself says about the ones in stock, or undefined when it can't separate them. */
export function compareVerdict(products: Product[]): Verdict | undefined {
  const available = products.filter(({ offer }) => offer.stock > 0)
  const [cheapest, next] = [...available].sort((a, b) => a.offer.priceEgp - b.offer.priceEgp)
  if (!cheapest || !next) return undefined
  const saving = next.offer.priceEgp - cheapest.offer.priceEgp

  const picks = available.flatMap((product) => {
    const others = available.filter((other) => other !== product)
    const uses = product.useCases.filter((useCase) => !others.some((other) => other.useCases.includes(useCase)))
    return uses.length > 0 ? [{ product, uses }] : []
  })
  return saving === 0 && picks.length === 0 ? undefined : { cheapest, saving, picks }
}
