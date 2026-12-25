import { useRef } from 'react'
import { useLoaderData, useSearchParams } from 'react-router'
import { X } from 'lucide-react'
import { AskBox } from '@/components/AskBox'
import { ProductBand } from '@/components/ProductBand'
import type { Need } from '@/data/search'
import { useLocale, useT, useTitle } from '@/i18n/locale'
import { missingText, needLabel, reasons } from '@/i18n/searchText'
import { REMOVED, type loadSearch } from './searchQuery'
import styles from './Search.module.css'

export function Search() {
  const { query, needs, matches, close, ignored } = useLoaderData<typeof loadSearch>()
  const locale = useLocale()
  const t = useT()
  const [, setSearchParams] = useSearchParams()
  const status = useRef<HTMLParagraphElement>(null)
  useTitle(query || t('search.title'))

  function remove({ id }: Need) {
    // A new history entry, so the back button puts the need back.
    setSearchParams(
      (params) => {
        params.append(REMOVED, id)
        return params
      },
      { preventScrollReset: true },
    )
    // The pressed button is about to go; keep keyboard users next to the results.
    status.current?.focus({ preventScroll: true })
  }

  const isCheapestFirst = needs.some(({ type }) => type === 'cheap')

  return (
    <div className={styles.page}>
      <div className={styles.board}>
        <h1 className={styles.title}>{t('search.title')}</h1>
        <AskBox query={query} examples={needs.length === 0} />

        {needs.length > 0 && (
          <div className={styles.needs}>
            <p id="needs-label" className={styles.needsLabel}>
              {t('search.understood')}
            </p>
            <ul aria-labelledby="needs-label">
              {needs.map((need) => {
                const label = needLabel(need, t, locale)
                return (
                  <li key={need.id}>
                    <button
                      type="button"
                      className={styles.need}
                      aria-label={t('search.removeNeed', { need: label })}
                      onClick={() => remove(need)}
                    >
                      <bdi>{label}</bdi>
                      <X aria-hidden size={18} strokeWidth={2.5} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
        {ignored.length > 0 && (
          <p className={styles.ignored}>{t('search.ignored', { words: ignored.join(t('list.comma')) })}</p>
        )}
      </div>

      <p ref={status} role="status" tabIndex={-1} className={styles.count}>
        {needs.length > 0 && t('category.results', { n: matches.length })}
      </p>

      {query && needs.length === 0 && (
        <div className={styles.message}>
          <h2>{t('search.notUnderstood')}</h2>
          <p>{t('search.notUnderstoodBody')}</p>
        </div>
      )}

      {needs.length > 0 && matches.length === 0 && (
        <div className={styles.message}>
          <h2>{t('search.noMatch')}</h2>
          <p>{t(close.length > 0 ? 'search.noMatchClose' : 'search.noMatchBody')}</p>
        </div>
      )}

      {matches.length > 0 && (
        <>
          <p className={styles.note}>
            {t(isCheapestFirst ? 'search.orderCheap' : 'search.order')} {t('category.demo')}
          </p>
          <ol className={styles.bands}>
            {matches.map((product, index) => {
              const why = reasons(product, needs, t, locale)
              return (
                <li key={product.slug}>
                  <ProductBand
                    product={product}
                    rank={index + 1}
                    note={
                      why.length > 0 && (
                        <p className={styles.why}>
                          <strong>{t('search.why')}</strong> <bdi>{why.join(t('list.comma'))}</bdi>
                        </p>
                      )
                    }
                  />
                </li>
              )
            })}
          </ol>
        </>
      )}

      {close.length > 0 && (
        <section aria-labelledby="close-title" className={styles.close}>
          <h2 id="close-title">{t('search.close')}</h2>
          <p className={styles.note}>
            {t('search.closeNote')} {matches.length === 0 && t('category.demo')}
          </p>
          <ul className={styles.bands}>
            {close.map(({ product, missing, isKnown }) => (
              <li key={product.slug}>
                <ProductBand
                  product={product}
                  heading="h3"
                  note={<p className={styles.missing}>{missingText(product, missing, isKnown, t, locale)}</p>}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
