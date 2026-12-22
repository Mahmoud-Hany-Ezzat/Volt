import type { Locale } from '../../i18n/strings.ts'
import type { Offer, Review } from '../types.ts'

/** Invented price and stock. Every price in the catalogue goes through here. */
export function demoOffer(priceEgp: number, stock: number): Offer {
  return { priceEgp, stock, isDemo: true }
}

/** Invented review. There is no author field, so nobody is made to look like a customer. */
export function demoReview(rating: Review['rating'], lang: Locale, text: string): Review {
  return { rating, lang, text, isDemo: true }
}
