/**
 * The shopping cart, kept in this browser until there are accounts.
 * It holds slugs and quantities only: names, prices and stock always come from the catalogue.
 */
import { createSavedValue } from './savedValue.ts'
import type { Product } from './types.ts'

export interface CartLine {
  slug: string
  quantity: number
}

/** Reads a saved cart, dropping anything that isn't a valid line. */
export function parseCart(saved: string | null): CartLine[] {
  try {
    const value: unknown = JSON.parse(saved ?? '[]')
    if (!Array.isArray(value)) return []
    const lines = new Map<string, number>()
    for (const { slug, quantity } of value as Partial<CartLine>[]) {
      if (typeof slug === 'string' && Number.isInteger(quantity) && quantity! > 0) lines.set(slug, quantity!)
    }
    return [...lines].map(([slug, quantity]) => ({ slug, quantity }))
  } catch {
    return []
  }
}

/** The cart with one product set to a quantity. New products go last; zero removes the line. */
export function withQuantity(lines: CartLine[], slug: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((line) => line.slug !== slug)
  if (!lines.some((line) => line.slug === slug)) return [...lines, { slug, quantity }]
  return lines.map((line) => (line.slug === slug ? { slug, quantity } : line))
}

/** The cart's lines with their products, in cart order. */
export function withProducts(lines: CartLine[], products: Product[]) {
  return lines.flatMap(({ slug, quantity }) => {
    const product = products.find((candidate) => candidate.slug === slug)
    return product ? [{ product, quantity }] : []
  })
}

/** What can be ordered now: sold-out products are left out of the order and its total. */
export function orderable(lines: { product: Product; quantity: number }[]) {
  const available = lines.filter(({ product }) => product.offer.stock > 0)
  return {
    lines: available,
    total: available.reduce((sum, { product, quantity }) => sum + product.offer.priceEgp * quantity, 0),
  }
}

const cart = createSavedValue('volt.cart', parseCart)

export const getCart = cart.get
export const useCart = cart.useValue

export function setQuantity(slug: string, quantity: number) {
  cart.set(withQuantity(cart.get(), slug, quantity))
}
