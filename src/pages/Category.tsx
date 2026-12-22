import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import {
  isRouteErrorResponse,
  useLoaderData,
  useLocation,
  useNavigation,
  useRouteError,
  useSearchParams,
} from 'react-router'
import { SlidersHorizontal } from 'lucide-react'
import { ProductBand } from '@/components/ProductBand'
import { categories } from '@/data/categories'
import { formatPrice, useLocale, useT } from '@/i18n/locale'
import { strings } from '@/i18n/strings'
import { filterParams, quickSpecs, sorts, type loadCategory } from './categoryQuery'
import { NotFound } from './Stub'
import styles from './Category.module.css'

export function Category() {
  const { category, options, products } = useLoaderData<typeof loadCategory>()
  const locale = useLocale()
  const t = useT()
  const id = useId()
  const [params, setParam] = useFilters()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const other = locale === 'ar' ? 'en' : 'ar'
  const label = categories.find(({ slug }) => slug === category)!.label
  const activeCount = [...params.keys()].filter((key) => filterParams.includes(key)).length

  useEffect(() => {
    document.title = `${t(label)} | Volt`
    return () => {
      document.title = 'Volt'
    }
  })

  function clearFilters() {
    setParam((next) => filterParams.forEach((name) => next.delete(name)))
  }

  const toggle = (name: string, value: string) => ({
    checked: params.getAll(name).includes(value),
    onChange: () =>
      setParam((next) => (next.has(name, value) ? next.delete(name, value) : next.append(name, value))),
  })

  return (
    <div className={styles.page}>
      <header className={styles.board}>
        <h1 className={styles.title}>
          {t(label)}{' '}
          <span className={styles.titleOther} lang={other} dir={other === 'ar' ? 'rtl' : 'ltr'} aria-hidden>
            {strings[other][label]}
          </span>
        </h1>
        <div role="group" aria-labelledby={`${id}-needs`} className={styles.needs}>
          <p id={`${id}-needs`} className={styles.needsLabel}>
            {t('category.needs')}
          </p>
          {options.useCases.map((useCase) => {
            const { checked, onChange } = toggle('use', useCase)
            return (
              <button key={useCase} type="button" className={styles.need} aria-pressed={checked} onClick={onChange}>
                {t(`use.${useCase}`)}
              </button>
            )
          })}
        </div>
      </header>

      <div className={styles.layout}>
        <button
          type="button"
          className={styles.filtersToggle}
          aria-expanded={filtersOpen}
          aria-controls={`${id}-filters`}
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <SlidersHorizontal aria-hidden size={18} />
          {t('filters.title')}
          {activeCount > 0 && ` (${activeCount})`}
        </button>

        <section
          id={`${id}-filters`}
          aria-label={t('filters.title')}
          className={filtersOpen ? styles.filters : `${styles.filters} ${styles.filtersClosed}`}
        >
          <FilterGroup legend={t('filters.price')}>
            <div className={styles.priceRow}>
              {(['min', 'max'] as const).map((name) => (
                <PriceBox
                  key={name}
                  label={t(name === 'min' ? 'filters.priceFrom' : 'filters.priceTo')}
                  placeholder={options.price[name]}
                  value={params.get(name) ?? ''}
                  onChange={(value) => setParam((next) => (value ? next.set(name, value) : next.delete(name)))}
                />
              ))}
            </div>
          </FilterGroup>

          {options.kinds.length > 1 && (
            <FilterGroup legend={t('filters.kind')}>
              {options.kinds.map((kind) => (
                <Check key={kind} {...toggle('kind', kind)}>
                  {t(`kind.${kind}`)}
                </Check>
              ))}
            </FilterGroup>
          )}

          {quickSpecs[category].length > 0 && (
            <FilterGroup legend={t('filters.specs')}>
              {quickSpecs[category].map((spec) => (
                <Check key={spec.id} {...toggle('spec', spec.id)}>
                  {t(spec.label)}
                </Check>
              ))}
            </FilterGroup>
          )}

          <FilterGroup legend={t('filters.brand')}>
            {options.brands.map((brand) => (
              <Check key={brand} {...toggle('brand', brand)}>
                {brand}
              </Check>
            ))}
          </FilterGroup>

          <FilterGroup legend={t('filters.stock')}>
            <Check {...toggle('stock', '1')}>{t('filters.inStock')}</Check>
          </FilterGroup>
        </section>

        <section className={styles.results} aria-label={t(label)}>
          <div className={styles.toolbar}>
            <p role="status" className={styles.count}>
              {t('category.results', { n: products.length })}
            </p>
            {activeCount > 0 && (
              <button type="button" className={styles.clear} onClick={clearFilters}>
                {t('filters.clear')}
              </button>
            )}
            <label className={styles.sort}>
              {t('sort.label')}
              <select
                value={params.get('sort') ?? 'featured'}
                onChange={(event) => setParam((next) => next.set('sort', event.target.value))}
              >
                {sorts.map((sort) => (
                  <option key={sort} value={sort}>
                    {t(`sort.${sort}`)}
                  </option>
                ))}
              </select>
            </label>
            <p className={styles.demo}>{t('category.demo')}</p>
          </div>

          {products.length > 0 ? (
            <ul className={styles.bands}>
              {products.map((product) => (
                <li key={product.slug}>
                  <ProductBand product={product} />
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.message}>
              <h2>{t('empty.title')}</h2>
              <p>{t('empty.body', { price: formatPrice(options.price.min, locale) })}</p>
              <button type="button" className={styles.action} onClick={clearFilters}>
                {t('filters.clear')}
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

/** The URL holds the filters, so a filtered page can be shared and survives a language switch. */
function useFilters() {
  const [current, setSearchParams] = useSearchParams()
  const { pathname } = useLocation()
  const { location: pending } = useNavigation()
  // Show a change as soon as it is made, while its results load.
  const params = pending?.pathname === pathname ? new URLSearchParams(pending.search) : current

  // Quick clicks can land before React renders the previous one, so build on the latest query.
  const query = params.toString()
  const latest = useRef(query)
  useEffect(() => {
    latest.current = query
  }, [query])

  function update(change: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(latest.current)
    change(next)
    latest.current = next.toString()
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }
  return [params, update] as const
}

function PriceBox({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string
  placeholder: number
  value: string
  onChange: (value: string) => void
}) {
  const input = useRef<HTMLInputElement>(null)

  // Follow the URL (cleared filters, a category link), but never overwrite someone mid-typing.
  useEffect(() => {
    if (input.current && input.current !== document.activeElement) input.current.value = value
  }, [value])

  return (
    <label className={styles.priceBox}>
      {label}
      <input
        ref={input}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={7}
        placeholder={String(placeholder)}
        defaultValue={value}
        onChange={(event) => {
          const digits = toDigits(event.target.value)
          if (digits !== event.target.value) event.target.value = digits
          onChange(digits)
        }}
      />
    </label>
  )
}

/** Keeps digits only, turning Arabic-Indic ones (٣٥) into 35. */
function toDigits(text: string): string {
  return text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660)).replace(/\D/g, '')
}

function FilterGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className={styles.group}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  )
}

function Check({ children, ...input }: { checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className={styles.check}>
      <input type="checkbox" {...input} />
      {children}
    </label>
  )
}

export function CategorySkeleton() {
  const t = useT()
  return (
    <div className={styles.page} role="status">
      <span className="visually-hidden">{t('category.loading')}</span>
      <div className={`${styles.board} ${styles.boardLoading}`} />
      <div className={styles.bandsLoading} />
    </div>
  )
}

export function CategoryError() {
  const error = useRouteError()
  const t = useT()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />

  return (
    <div className={styles.page}>
      <div className={styles.message} role="alert">
        <h1>{t('error.title')}</h1>
        <p>{t('error.body')}</p>
        <button type="button" className={styles.action} onClick={() => window.location.reload()}>
          {t('error.retry')}
        </button>
      </div>
    </div>
  )
}
