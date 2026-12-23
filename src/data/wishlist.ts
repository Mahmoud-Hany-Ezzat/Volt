/**
 * The wishlist, kept in this browser until there are accounts.
 * It holds product slugs only, newest first.
 */
import { createSavedValue } from './savedValue.ts'

/** Reads a saved wishlist, dropping anything that isn't a slug. */
export function parseWishlist(saved: string | null): string[] {
  try {
    const value: unknown = JSON.parse(saved ?? '[]')
    if (!Array.isArray(value)) return []
    return [...new Set(value.filter((slug) => typeof slug === 'string'))]
  } catch {
    return []
  }
}

/** The list with one product saved first, or taken out. */
export function withSaved(slugs: string[], slug: string, saved: boolean): string[] {
  const others = slugs.filter((other) => other !== slug)
  return saved ? [slug, ...others] : others
}

const wishlist = createSavedValue('volt.wishlist', parseWishlist)

export const getWishlist = wishlist.get
export const useWishlist = wishlist.useValue

export function setSaved(slug: string, saved: boolean) {
  wishlist.set(withSaved(wishlist.get(), slug, saved))
}
