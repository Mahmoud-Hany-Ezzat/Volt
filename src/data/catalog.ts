/**
 * How pages read products. Everything here is async and returns plain data, so the
 * backend can replace the inside of these functions without the pages changing.
 */
import type { AccessorySpecs, AudioSpecs, CategorySlug, GamingSpecs, Product, SpecsByCategory, UseCase } from './types.ts'

type NumericKeys<T> = {
  [K in keyof T]-?: NonNullable<T[K]> extends number ? K : never
}[keyof T]

/** Every spec that is a number, in any category: 'ramGb', 'displayInches', 'weightG'… */
export type NumericSpec = { [C in CategorySlug]: NumericKeys<SpecsByCategory[C]> }[CategorySlug]

/** What a product is within a mixed category such as audio or accessories. */
export type ProductKind = AudioSpecs['form'] | GamingSpecs['kind'] | AccessorySpecs['kind']

export interface Range {
  min?: number
  max?: number
}

export interface ProductFilters {
  /** Matches any of these brands. */
  brands?: string[]
  /** Matches any of these kinds, e.g. 'earbuds' or 'console'. See getKind. */
  kinds?: ProductKind[]
  /** Must suit all of these uses. */
  useCases?: UseCase[]
  price?: Range
  inStock?: boolean
  minRating?: number
  /** e.g. { ramGb: { min: 16 }, weightG: { max: 1500 } }. Products missing the spec are left out. */
  specs?: Partial<Record<NumericSpec, Range>>
}

/** 'featured' keeps catalogue order, with sold-out products last. */
export type ProductSort = 'featured' | 'price-asc' | 'price-desc' | 'rating'

export interface ProductQuery<C extends CategorySlug = CategorySlug> {
  category?: C
  filters?: ProductFilters
  sort?: ProductSort
}

export interface FilterOptions {
  brands: string[]
  /** Empty for categories where every product is the same kind of thing. */
  kinds: ProductKind[]
  useCases: UseCase[]
  price: { min: number; max: number }
}

/** Loaded on first use, so the catalogue stays out of the main bundle. */
async function loadProducts(): Promise<Product[]> {
  return (await import('./products/index.ts')).products
}

/** One product by its URL slug, or undefined when there is none. */
export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await loadProducts()).find((product) => product.slug === slug)
}

/** Several products in the order asked for, skipping unknown slugs. For cart, wishlist and compare. */
export async function getProducts(slugs: string[]): Promise<Product[]> {
  const bySlug = new Map((await loadProducts()).map((product) => [product.slug, product]))
  return slugs.flatMap((slug) => bySlug.get(slug) ?? [])
}

/** Products in a category (or all of them), filtered and sorted. */
export async function listProducts<C extends CategorySlug = CategorySlug>({
  category,
  filters = {},
  sort = 'featured',
}: ProductQuery<C> = {}): Promise<Extract<Product, { category: C }>[]> {
  return (await loadProducts())
    .filter((product): product is Extract<Product, { category: C }> => !category || product.category === category)
    .filter((product) => matches(product, filters))
    .sort(comparators[sort])
}

/** In-stock products of the same type, closest in price first. */
export async function getAlternatives(product: Product, limit = 3): Promise<Product[]> {
  const distance = (other: Product) => Math.abs(other.offer.priceEgp - product.offer.priceEgp)
  return (await listProducts({ category: product.category, filters: { inStock: true } }))
    .filter((other) => other.slug !== product.slug && getKind(other) === getKind(product))
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, limit)
}

/**
 * A few in-stock products for a use. Products made mainly for it come first, then the better rated,
 * then the cheaper. Each is a different type while there are enough types to go round.
 */
export async function getPicksForUse(useCase: UseCase, limit = 3): Promise<Product[]> {
  const suited = (await listProducts({ filters: { useCases: [useCase], inStock: true } })).sort(
    (a, b) =>
      a.useCases.indexOf(useCase) - b.useCases.indexOf(useCase) || comparators.rating(a, b) || comparators['price-asc'](a, b),
  )
  const type = (product: Product) => getKind(product) ?? product.category
  const isFirstOfType = (product: Product) => suited.find((other) => type(other) === type(product)) === product
  return [...suited.filter(isFirstOfType), ...suited.filter((product) => !isFirstOfType(product))].slice(0, limit)
}

/** What the filter panel can offer for a category, or undefined when it has no products. */
export async function getFilterOptions(category: CategorySlug): Promise<FilterOptions | undefined> {
  const products = await listProducts({ category })
  if (products.length === 0) return undefined
  const prices = products.map((product) => product.offer.priceEgp)
  return {
    brands: [...new Set(products.map((product) => product.brand))].sort(),
    kinds: [...new Set(products.flatMap((product) => getKind(product) ?? []))].sort(),
    useCases: [...new Set(products.flatMap((product) => product.useCases))].sort(),
    price: { min: Math.min(...prices), max: Math.max(...prices) },
  }
}

/** The product's kind, or undefined for phones, laptops and TVs. */
export function getKind({ specs }: Product): ProductKind | undefined {
  if ('form' in specs) return specs.form
  if ('kind' in specs) return specs.kind
  return undefined
}

/** Average rating to one decimal place, or undefined when there are no reviews. */
export function getRating({ reviews }: Product): { average: number; count: number } | undefined {
  if (reviews.length === 0) return undefined
  const total = reviews.reduce((sum, review) => sum + review.rating, 0)
  return { average: Math.round((total / reviews.length) * 10) / 10, count: reviews.length }
}

function matches(product: Product, filters: ProductFilters): boolean {
  const { brands, kinds, useCases, price, inStock, minRating, specs } = filters
  if (brands?.length && !brands.includes(product.brand)) return false
  if (kinds?.length) {
    const kind = getKind(product)
    if (!kind || !kinds.includes(kind)) return false
  }
  if (useCases && !useCases.every((useCase) => product.useCases.includes(useCase))) return false
  if (price && !inRange(product.offer.priceEgp, price)) return false
  if (inStock && product.offer.stock === 0) return false
  if (minRating !== undefined && (getRating(product)?.average ?? 0) < minRating) return false

  const values = new Map<string, unknown>(Object.entries(product.specs))
  return Object.entries(specs ?? {}).every(([name, range]) => {
    const value = values.get(name)
    return typeof value === 'number' && inRange(value, range)
  })
}

function inRange(value: number, { min = -Infinity, max = Infinity }: Range): boolean {
  return value >= min && value <= max
}

const comparators: Record<ProductSort, (a: Product, b: Product) => number> = {
  featured: (a, b) => Number(a.offer.stock === 0) - Number(b.offer.stock === 0),
  'price-asc': (a, b) => a.offer.priceEgp - b.offer.priceEgp,
  'price-desc': (a, b) => b.offer.priceEgp - a.offer.priceEgp,
  rating: (a, b) => (getRating(b)?.average ?? 0) - (getRating(a)?.average ?? 0),
}
