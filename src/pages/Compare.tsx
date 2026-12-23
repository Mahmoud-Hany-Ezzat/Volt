import { useState, type CSSProperties } from 'react'
import { Link, useLoaderData, useSearchParams } from 'react-router'
import { X } from 'lucide-react'
import { ProductPicture } from '@/components/ProductPicture'
import { Stock } from '@/components/Stock'
import { getRating } from '@/data/catalog'
import { categories } from '@/data/categories'
import type { Product } from '@/data/types'
import { formatPrice, useLocale, useT, useTitle } from '@/i18n/locale'
import { compareSpecs } from '@/i18n/productSpecs'
import { compareSearch, MAX_PICKS, type loadCompare } from './compareQuery'
import styles from './Compare.module.css'

export function Compare() {
  const { products, others } = useLoaderData<typeof loadCompare>()
  const [, setSearchParams] = useSearchParams()
  const locale = useLocale()
  const t = useT()
  const [onlyDifferences, setOnlyDifferences] = useState(false)
  useTitle(t('compare.title'))

  function show(slugs: string[]) {
    setSearchParams(compareSearch(slugs), { replace: true, preventScrollReset: true })
  }

  if (products.length === 0) return <Empty />

  const slugs = products.map(({ slug }) => slug)
  const comma = t('list.comma')
  const rows = [
    {
      label: t('compare.rating'),
      cells: products.map((product) => {
        const rating = getRating(product)
        return rating ? [t('compare.ratingValue', { average: rating.average.toFixed(1), count: rating.count })] : []
      }),
    },
    {
      label: t('compare.suits'),
      cells: products.map(({ useCases }) => [useCases.map((useCase) => t(`use.${useCase}`)).join(comma)]),
    },
    ...compareSpecs(products, t),
    { label: t('product.goodToKnow'), cells: products.map(({ goodToKnow }) => [goodToKnow[locale]]) },
  ]
  const shown = onlyDifferences && products.length > 1 ? rows.filter(({ cells }) => differ(cells)) : rows

  return (
    <div className={styles.page} style={{ '--columns': products.length } as CSSProperties}>
      <h1 className={styles.title}>{t('compare.title')}</h1>

      <div className={styles.toolbar}>
        {products.length < MAX_PICKS && others.length > 0 && (
          <label className={styles.picker}>
            {t(products.length === 1 ? 'compare.addSecond' : 'compare.addThird')}
            <select value="" onChange={(event) => show([...slugs, event.target.value])}>
              <option value="" disabled>
                {t('compare.choose')}
              </option>
              {others.map((product) => (
                <option key={product.slug} value={product.slug}>
                  {product.name[locale]}
                </option>
              ))}
            </select>
          </label>
        )}
        {products.length > 1 && (
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={onlyDifferences}
              onChange={() => setOnlyDifferences(!onlyDifferences)}
            />
            {t('compare.onlyDifferences')}
          </label>
        )}
      </div>

      {products.length > 1 && <Verdict products={products} />}

      {/* Roles are spelled out because the phone layout uses grid, which drops table semantics. */}
      <table className={styles.table} role="table">
        <caption className="visually-hidden">{t('compare.title')}</caption>
        <thead role="rowgroup">
          <tr role="row">
            <td role="cell" className={styles.corner} />
            {products.map((product) => (
              <th key={product.slug} role="columnheader" scope="col" className={styles.product}>
                <div className={product.offer.stock === 0 ? `${styles.head} ${styles.soldOut}` : styles.head}>
                  <div className={styles.picture}>
                    <ProductPicture product={product} />
                  </div>
                  <Link to={`/${locale}/p/${product.slug}`} className={styles.name}>
                    {product.name[locale]}
                  </Link>
                  <span className={`${styles.plate} price`}>{formatPrice(product.offer.priceEgp, locale)}</span>
                  <span className={styles.stock}>
                    <Stock count={product.offer.stock} />
                  </span>
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={t('compare.removeName', { name: product.name[locale] })}
                    onClick={() => show(slugs.filter((slug) => slug !== product.slug))}
                  >
                    <X aria-hidden size={18} />
                    {t('cart.remove')}
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {shown.map(({ label, cells }) => (
            <tr key={label} role="row">
              <th role="rowheader" scope="row" className={styles.label}>
                {label}
              </th>
              {cells.map((values, index) => (
                <td key={slugs[index]} role="cell">
                  {values.length > 0 ? (
                    values.map((value) => (
                      <div key={value}>
                        <bdi>{value}</bdi>
                      </div>
                    ))
                  ) : (
                    <>
                      <span aria-hidden>–</span>
                      <span className="visually-hidden">{t('compare.notListed')}</span>
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <p className={styles.note}>
        {t('compare.dash')} {t('category.demo')}
      </p>
    </div>
  )
}

/** What the data itself says about the ones in stock: the cheapest, and the uses only one of them suits. */
function Verdict({ products }: { products: Product[] }) {
  const locale = useLocale()
  const t = useT()

  const available = products.filter(({ offer }) => offer.stock > 0)
  const [cheapest, next] = [...available].sort((a, b) => a.offer.priceEgp - b.offer.priceEgp)
  if (!cheapest || !next) return null
  const saving = next.offer.priceEgp - cheapest.offer.priceEgp

  const picks = available.flatMap((product) => {
    const others = available.filter((other) => other !== product)
    const uses = product.useCases.filter((useCase) => !others.some((other) => other.useCases.includes(useCase)))
    return uses.length > 0 ? [{ product, uses }] : []
  })
  if (saving === 0 && picks.length === 0) return null

  return (
    <section className={styles.verdict} aria-labelledby="verdict">
      <h2 id="verdict">{t('compare.verdict')}</h2>
      <ul>
        {saving > 0 && (
          <li>
            {t('compare.cheapest', { name: cheapest.name[locale], saving: formatPrice(saving, locale) })}
          </li>
        )}
        {picks.map(({ product, uses }) => (
          <li key={product.slug}>
            {t('compare.onlyOneFor', {
              name: product.name[locale],
              uses: uses.map((useCase) => t(`use.${useCase}`)).join(t('list.comma')),
            })}
          </li>
        ))}
      </ul>
    </section>
  )
}

function Empty() {
  const locale = useLocale()
  const t = useT()
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{t('compare.title')}</h1>
      <div className={styles.empty}>
        <h2>{t('compare.emptyTitle')}</h2>
        <p>{t('compare.emptyBody', { max: MAX_PICKS })}</p>
        <ul>
          {categories.map(({ slug, label }) => (
            <li key={slug}>
              <Link to={`/${locale}/c/${slug}`}>{t(label)}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function differ(cells: string[][]): boolean {
  return new Set(cells.map((values) => values.join('\n'))).size > 1
}
