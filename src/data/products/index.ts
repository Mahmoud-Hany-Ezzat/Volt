import type { Product } from '../types.ts'
import { accessories } from './accessories.ts'
import { audio } from './audio.ts'
import { gaming } from './gaming.ts'
import { laptops } from './laptops.ts'
import { phones } from './phones.ts'
import { tvs } from './tvs.ts'

/** The whole demo catalogue. Pages read it through `src/data/catalog.ts`, not from here. */
export const products: Product[] = [...phones, ...laptops, ...tvs, ...audio, ...gaming, ...accessories].map(
  (product) => ({ ...product, name: { ...product.name, ar: keepOrder(product.name.ar) } }),
)

/**
 * "USB-C، 7 في 1" would show the 7 before "USB-C": a number after an English word joins its
 * left-to-right run, comma included. An invisible right-to-left mark before the comma ends the run.
 */
function keepOrder(arabic: string): string {
  return arabic.replaceAll('،', '\u200f،')
}
