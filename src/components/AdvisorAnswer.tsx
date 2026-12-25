import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Answer, Fact } from '@/data/advisor'
import { getRating } from '@/data/catalog'
import type { Product } from '@/data/types'
import { formatPrice, useLocale, useT } from '@/i18n/locale'
import { topicSpecs } from '@/i18n/productSpecs'
import { evidenceFor, missingText, needLabel, reasons } from '@/i18n/searchText'
import type { StringKey } from '@/i18n/strings'
import { compareSearch } from '@/pages/compareQuery'
import { Stock } from './Stock'
import styles from './AdvisorAnswer.module.css'

/** Shown before "see all results". */
const MAX_PICKS_SHOWN = 3

/** One answer, written from the facts it holds, so it changes language with the page. */
export function AdvisorAnswer({ answer, onFollow }: { answer: Answer; onFollow: () => void }) {
  const locale = useLocale()
  const t = useT()

  switch (answer.type) {
    case 'policy':
      return (
        <>
          {answer.topics.map((topic) => (
            <div key={topic} className={styles.fact}>
              <p>
                <strong>{t(`help.${topic}`)}:</strong> {t(`policy.${topic}`)}
              </p>
              <p className={styles.source}>
                {t('advisor.source')}{' '}
                <Link to={`/${locale}/help#${topic}`} onClick={onFollow}>
                  {t('advisor.sourceHelp')}
                </Link>
              </p>
            </div>
          ))}
          <p className={styles.quiet}>{t('policy.notOpen')}</p>
        </>
      )
    case 'unknown':
      return <p>{t('advisor.unknown')}</p>

    case 'picks': {
      const { needs, matches, close, ignored, query } = answer
      const shown = matches.slice(0, MAX_PICKS_SHOWN)
      const intro: StringKey =
        matches.length > 1
          ? 'advisor.pick'
          : matches.length === 1
            ? 'advisor.pickOne'
            : close.length > 0
              ? 'advisor.pickClose'
              : 'advisor.pickNone'
      return (
        <>
          <p className={styles.quiet}>
            {t('advisor.understood', { needs: needs.map((need) => needLabel(need, t, locale)).join(t('list.comma')) })}
            {ignored.length > 0 && <br />}
            {ignored.length > 0 && t('search.ignored', { words: ignored.join(t('list.comma')) })}
          </p>
          <p>{t(intro)}</p>
          <ul className={styles.products}>
            {matches.length > 0
              ? shown.map((product) => (
                  <ProductLine key={product.slug} product={product} onFollow={onFollow}>
                    {reasons(product, needs, t, locale).join(t('list.comma'))}
                  </ProductLine>
                ))
              : close.slice(0, 1).map(({ product, missing, isKnown }) => (
                  <ProductLine key={product.slug} product={product} onFollow={onFollow}>
                    {missingText(product, missing, isKnown, t, locale)}
                  </ProductLine>
                ))}
          </ul>
          <p className={styles.links}>
            <Link to={`/${locale}/search?${new URLSearchParams({ q: query })}`} onClick={onFollow}>
              {matches.length > shown.length ? t('advisor.seeAll', { n: matches.length }) : t('advisor.seeSearch')}
            </Link>
            <CompareLink products={shown} onFollow={onFollow} />
          </p>
        </>
      )
    }

    case 'others': {
      const { product, others, cheaper, sameType } = answer
      const name = product.name[locale]
      const start = cheaper ? 'advisor.cheaper' : 'advisor.others'
      return (
        <>
          <p>{t(others.length === 0 ? `${start}None` : sameType ? start : `${start}Other`, { name })}</p>
          <ul className={styles.products}>
            {others.map((other) => {
              const saving = product.offer.priceEgp - other.offer.priceEgp
              return (
                <ProductLine key={other.slug} product={other} onFollow={onFollow}>
                  {other.goodToKnow[locale]}
                  {saving > 0 && ` (${t('advisor.saves', { amount: formatPrice(saving, locale) })})`}
                </ProductLine>
              )
            })}
          </ul>
          <p className={styles.links}>
            <CompareLink products={[product, ...others].slice(0, 3)} onFollow={onFollow} />
          </p>
        </>
      )
    }

    case 'compare': {
      const { products, verdict } = answer
      return (
        <>
          <ul className={styles.products}>
            {products.map((product) => (
              <ProductLine key={product.slug} product={product} onFollow={onFollow} />
            ))}
          </ul>
          {verdict ? (
            <ul className={styles.points}>
              {verdict.saving > 0 && (
                <li>
                  {t('compare.cheapest', {
                    name: verdict.cheapest.name[locale],
                    saving: formatPrice(verdict.saving, locale),
                  })}
                </li>
              )}
              {verdict.picks.map(({ product, uses }) => (
                <li key={product.slug}>
                  {t('compare.onlyOneFor', {
                    name: product.name[locale],
                    uses: uses.map((use) => t(`use.${use}`)).join(t('list.comma')),
                  })}
                </li>
              ))}
            </ul>
          ) : (
            <p>{t('advisor.verdictNone')}</p>
          )}
          <p className={styles.links}>
            <CompareLink products={products} onFollow={onFollow} />
          </p>
        </>
      )
    }

    case 'product': {
      const { product, facts } = answer
      return (
        <>
          <p>
            <Link to={`/${locale}/p/${product.slug}`} onClick={onFollow} className={styles.subject}>
              {product.name[locale]}
            </Link>
          </p>
          {facts.map((fact, index) => (
            <FactText key={index} product={product} fact={fact} onFollow={onFollow} />
          ))}
        </>
      )
    }
  }
}

/** A fact, followed by a link to the part of the product page it came from. */
function FactText({ product, fact, onFollow }: { product: Product; fact: Fact; onFollow: () => void }) {
  const locale = useLocale()
  const t = useT()

  const withSource = (content: ReactNode, section?: 'specs' | 'connections' | 'reviews') => (
    <div className={styles.fact}>
      {content}
      <p className={styles.source}>
        {t('advisor.source')}{' '}
        <Link to={`/${locale}/p/${product.slug}${section ? `#${section}` : ''}`} onClick={onFollow}>
          {t(section ? `product.${section}` : 'advisor.sourceProduct')}
        </Link>
      </p>
    </div>
  )

  switch (fact.type) {
    case 'summary':
      return withSource(<p>{product.description[locale]}</p>)
    case 'catch':
      return withSource(
        <p>
          <strong>{t('product.goodToKnow')}:</strong> {product.goodToKnow[locale]}
        </p>,
      )
    case 'price':
      return withSource(<p>{t('advisor.priceIs', { price: formatPrice(product.offer.priceEgp, locale) })}</p>)
    case 'stock': {
      const { stock } = product.offer
      return withSource(
        <p>
          {t('advisor.stockLabel')} <Stock count={stock} />
        </p>,
      )
    }
    case 'reviews': {
      const rating = getRating(product)
      if (!rating) return <p>{t('advisor.noSpec')}</p>
      return withSource(
        <>
          <p>{t('advisor.reviewsAre', { average: rating.average.toFixed(1), count: rating.count })}</p>
          <ul className={styles.points}>
            {product.reviews.map((review) => (
              <li key={review.text} lang={review.lang} dir={review.lang === 'ar' ? 'rtl' : 'ltr'}>
                {review.text} ({t('product.stars', { n: review.rating })})
              </li>
            ))}
          </ul>
        </>,
        'reviews',
      )
    }
    case 'spec': {
      const { rows, section } = topicSpecs(product, fact.topic, t)
      if (rows.length === 0) return <p>{t('advisor.noSpec')}</p>
      return withSource(
        <dl className={styles.specs}>
          {rows.map(({ label, value }) => (
            <div key={`${label} ${value}`}>
              <dt>{t(label)}</dt>
              <dd>
                <bdi>{value}</bdi>
              </dd>
            </div>
          ))}
        </dl>,
        section,
      )
    }
    case 'need': {
      const { need, answer } = fact
      if (need.type === 'use') {
        const use = answer ? evidenceFor(product, need.useCase, t) : t(`use.${need.useCase}`)
        return withSource(<p>{t(answer ? 'advisor.useYes' : 'search.notFor', { use })}</p>)
      }
      const key = answer === undefined ? 'search.unconfirmed' : answer ? 'advisor.yes' : 'advisor.no'
      const text = <p>{t(key, { need: needLabel(need, t, locale) })}</p>
      if (answer === undefined) return <div className={styles.fact}>{text}</div>
      return withSource(text)
    }
  }
}

function ProductLine({
  product,
  onFollow,
  children,
}: {
  product: Product
  onFollow: () => void
  children?: ReactNode
}) {
  const locale = useLocale()
  const { priceEgp, stock } = product.offer
  return (
    <li>
      <Link to={`/${locale}/p/${product.slug}`} onClick={onFollow}>
        {product.name[locale]}
      </Link>
      <span className={stock === 0 ? `${styles.plate} ${styles.soldOut} price` : `${styles.plate} price`}>
        {formatPrice(priceEgp, locale)}
      </span>
      {children && <p>{children}</p>}
      {stock === 0 && (
        <p>
          <Stock count={stock} />
        </p>
      )}
    </li>
  )
}

/** The compare page only takes products from one category. */
function CompareLink({ products, onFollow }: { products: Product[]; onFollow: () => void }) {
  const locale = useLocale()
  const t = useT()
  if (products.length < 2 || products.some(({ category }) => category !== products[0]!.category)) return null
  return (
    <Link to={`/${locale}/compare?${compareSearch(products.map(({ slug }) => slug))}`} onClick={onFollow}>
      {t('advisor.compareThem')}
    </Link>
  )
}
