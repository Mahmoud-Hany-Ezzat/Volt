/**
 * The shopping cart, kept in this browser until there are accounts.
 * It holds slugs and quantities only: names, prices and stock always come from the catalogue.
 */
import { useSyncExternalStore } from 'react'

export interface CartLine {
  slug: string
  quantity: number
}

const STORAGE_KEY = 'volt.cart'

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

let cart: CartLine[] | undefined
const listeners = new Set<() => void>()

export function getCart(): CartLine[] {
  cart ??= load()
  return cart
}

export function setQuantity(slug: string, quantity: number) {
  cart = withQuantity(getCart(), slug, quantity)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  } catch {
    // Storage is full or blocked: the cart still works until the tab closes.
  }
  listeners.forEach((listener) => listener())
}

/** The cart, kept up to date with changes on this page and in other tabs. */
export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, getCart)
}

function load(): CartLine[] {
  try {
    return parseCart(localStorage.getItem(STORAGE_KEY))
  } catch {
    return []
  }
}

function subscribe(listener: () => void) {
  const onStorage = ({ key }: StorageEvent) => {
    // A null key means all storage was cleared.
    if (key !== STORAGE_KEY && key !== null) return
    cart = load()
    listener()
  }
  listeners.add(listener)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}
