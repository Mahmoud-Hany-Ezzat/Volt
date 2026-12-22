import { data, type LoaderFunctionArgs } from 'react-router'
import {
  getFilterOptions,
  listProducts,
  type ProductFilters,
  type ProductKind,
  type ProductSort,
} from '@/data/catalog'
import { categorySlugs, type CategorySlug, type UseCase } from '@/data/types'
import type { StringKey } from '@/i18n/strings'

/** Ready-made spec filters, one checkbox each. The id is what appears in the URL. */
interface QuickSpec {
  id: string
  label: StringKey
  specs: NonNullable<ProductFilters['specs']>
}

export const quickSpecs: Record<CategorySlug, QuickSpec[]> = {
  phones: [
    { id: 'compact', label: 'quick.compact', specs: { displayInches: { max: 6.2 } } },
    { id: '256gb', label: 'quick.storage256', specs: { storageGb: { min: 256 } } },
  ],
  laptops: [
    { id: '16gb', label: 'quick.ram16', specs: { ramGb: { min: 16 } } },
    { id: 'light', label: 'quick.light', specs: { weightG: { max: 1499 } } },
    { id: '144hz', label: 'quick.fastScreen', specs: { refreshHz: { min: 144 } } },
  ],
  tvs: [
    { id: '55in', label: 'quick.inches55', specs: { displayInches: { min: 55 } } },
    { id: '144hz', label: 'quick.vrr144', specs: { maxVariableRefreshHz: { min: 144 } } },
  ],
  audio: [
    // Only products with noise cancelling have this figure.
    { id: 'anc', label: 'quick.anc', specs: { batteryHoursAncOn: { min: 1 } } },
    { id: '10h', label: 'quick.battery10', specs: { batteryHours: { min: 10 } } },
  ],
  gaming: [],
  accessories: [{ id: '65w', label: 'quick.watts65', specs: { outputWatts: { min: 65 } } }],
}

export const sorts: ProductSort[] = ['featured', 'price-asc', 'price-desc', 'rating']

/** Every filter the page can put in the URL. Sort is separate: it hides nothing. */
export const filterParams = ['use', 'brand', 'kind', 'spec', 'min', 'max', 'stock']

function readFilters(category: CategorySlug, params: URLSearchParams): ProductFilters {
  const price = (name: string) => {
    const value = params.get(name)
    return value && /^\d+$/.test(value) ? Number(value) : undefined
  }
  const chosen = params.getAll('spec')
  return {
    useCases: params.getAll('use') as UseCase[],
    brands: params.getAll('brand'),
    kinds: params.getAll('kind') as ProductKind[],
    price: { min: price('min'), max: price('max') },
    inStock: params.has('stock'),
    specs: Object.assign({}, ...quickSpecs[category].filter(({ id }) => chosen.includes(id)).map(({ specs }) => specs)),
  }
}

export async function loadCategory({ params, request }: LoaderFunctionArgs) {
  const category = categorySlugs.find((slug) => slug === params.category)
  const options = category && (await getFilterOptions(category))
  if (!options) throw data(null, { status: 404 })

  const { searchParams } = new URL(request.url)
  return {
    category,
    options,
    products: await listProducts({
      category,
      filters: readFilters(category, searchParams),
      sort: sorts.find((sort) => sort === searchParams.get('sort')),
    }),
  }
}
