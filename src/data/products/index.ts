import type { Product } from '../types.ts'
import { accessories } from './accessories.ts'
import { audio } from './audio.ts'
import { gaming } from './gaming.ts'
import { laptops } from './laptops.ts'
import { phones } from './phones.ts'
import { tvs } from './tvs.ts'

/** The whole demo catalogue. Pages read it through `src/data/catalog.ts`, not from here. */
export const products: Product[] = [...phones, ...laptops, ...tvs, ...audio, ...gaming, ...accessories]
