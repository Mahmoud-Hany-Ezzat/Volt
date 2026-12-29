import { Link, useLoaderData } from 'react-router'
import { ChevronLeft, MessageCircleQuestionMark, Star } from 'lucide-react'
import { useAdvisor } from '@/components/advisorContext'
import { AddToCart } from '@/components/AddToCart'
import { ProductBand } from '@/components/ProductBand'
import { ProductPicture } from '@/components/ProductPicture'
import { ReviewSummary } from '@/components/ReviewSummary'
import { SaveButton } from '@/components/SaveButton'
import { Stock } from '@/components/Stock'
import { getRating } from '@/data/catalog'
import { categories } from '@/data/categories'
import { getReviewSummary } from '@/data/reviewSummaries'
import type { Review } from '@/data/types'
import { formatPrice, useLocale, useT, useTitle } from '@/i18n/locale'
import { allSpecs, connections, type SpecRow } from '@/i18n/productSpecs'
import { compareSearch, MAX_PICKS } from './compareQuery'
import type { loadProduct } from './productQuery'
import styles from './Product.module.css'

export function Product() {
  const { product, alternatives } = useLoaderData<typeof loadProduct>()
  const locale = useLocale()
  const t = useT()
  const advisor = useAdvisor()
  useTitle(product.name[locale])

  const categoryPath = `/${locale}/c/${product.category}`
  const categoryLabel = categories.find(({ slug }) => slug === product.category)!.label
  const rating = getRating(product)
  const summary = getReviewSummary(product)
  const { priceEgp, stock } = product.offer
  const soldOut = stock === 0

  // Starts with this product and its closest alternatives; the compare page can change them.
  const picks = [product, ...alternatives].slice(0, MAX_PICKS).map(({ slug }) => slug)
  const comparePath = `/${locale}/compare?${compareSearch(picks)}`

  return (
    <div className={styles.page}>
      <Link to={categoryPath} className={styles.back}>
        <ChevronLeft aria-hidden size={20} />
        {t(categoryLabel)}
      </Link>

      <article className={soldOut ? `${styles.board} ${styles.soldOut}` : styles.board}>
        <div className={styles.picture}>
          <ProductPicture product={product} />
        </div>

        <div className={styles.about}>
          <h1 className={styles.name}>{product.name[locale]}</h1>

          <div className={styles.offer}>
            <p className={`${styles.plate} price`}>
              <span className="visually-hidden">{t('product.price')} </span>
              {formatPrice(priceEgp, locale)}
            </p>
            <p className={styles.stock}>
              <Stock count={stock} />
            </p>
            {soldOut && alternatives.length > 0 && <Link to="#others">{t('product.seeOthers')}</Link>}
            {rating && (
              <Link to="#reviews" className={styles.rating}>
                <Star aria-hidden size={18} fill="currentColor" />
                <span aria-hidden>
                  {rating.average.toFixed(1)} ({rating.count})
                </span>
                <span className="visually-hidden">{t('product.rating', rating)}</span>
              </Link>
            )}
            <SaveButton product={product} />
          </div>

          <AddToCart product={product} />
          <button type="button" className={styles.ask} onClick={advisor.open}>
            <MessageCircleQuestionMark aria-hidden size={20} />
            {t('advisor.askAbout')}
          </button>

          <p className={styles.description}>{product.description[locale]}</p>
          <p className={styles.catch}>
            <strong>{t('product.goodToKnow')}:</strong> {product.goodToKnow[locale]}
          </p>

          <div className={styles.suits}>
            <span id="suits">{t('product.suits')}</span>
            <ul aria-labelledby="suits">
              {product.useCases.map((useCase) => (
                <li key={useCase}>
                  <Link to={`${categoryPath}?use=${useCase}`}>{t(`use.${useCase}`)}</Link>
                </li>
              ))}
            </ul>
          </div>

          <p className={styles.note}>
            {!product.photo && `${t('product.isDrawing')} `}
            {t('product.demo')}
          </p>
        </div>
      </article>

      <div className={styles.details}>
        <section aria-labelledby="specs">
          <h2 id="specs">{t('product.specs')}</h2>
          <dl className={styles.specs}>
            <SpecRows rows={allSpecs(product, t)} />
          </dl>
          <p className={styles.note}>
            {t('product.unlisted')} {t('product.sources')}{' '}
            {product.specSources.map((url, index) => (
              <span key={url}>
                {index > 0 && t('list.comma')}
                <a href={url} target="_blank" rel="noreferrer">
                  <bdi>{new URL(url).hostname.replace(/^(www|m)\./, '')}</bdi>
                </a>
              </span>
            ))}
          </p>
        </section>

        <ConnectionsSection />
      </div>

      {product.reviews.length > 0 && (
        <section aria-labelledby="reviews" className={styles.section}>
          <h2 id="reviews">{t('product.reviews')}</h2>
          <p className={styles.note}>{t('product.reviewsDemo')}</p>
          {summary && (
            <div className={styles.summary}>
              <h3>{t('product.summary')}</h3>
              <ReviewSummary summary={summary} />
              <p className={styles.note}>{t('product.summaryNote')}</p>
            </div>
          )}
          <ul className={styles.reviews}>
            {product.reviews.map((review) => (
              <li key={review.text}>
                <Stars rating={review.rating} />
                <p lang={review.lang} dir={review.lang === 'ar' ? 'rtl' : 'ltr'}>
                  {review.text}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {alternatives.length > 0 && (
        <section aria-labelledby="others" className={styles.section}>
          <h2 id="others">{t('product.others')}</h2>
          <Link to={comparePath} className={styles.compare}>
            {t('compare.withThis')}
          </Link>
          <ul className={styles.bands}>
            {alternatives.map((other) => (
              <li key={other.slug}>
                <ProductBand product={other} heading="h3" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function ConnectionsSection() {
  const { product } = useLoaderData<typeof loadProduct>()
  const t = useT()
  const { worksWith, notCompatibleWith, ports, rows } = connections(product, t)
  if (![worksWith, notCompatibleWith, ports, rows].some((list) => list.length > 0)) return null

  return (
    <section aria-labelledby="connections">
      <h2 id="connections">{t('product.connections')}</h2>
      <dl className={styles.specs}>
        <ListRow label={t('product.worksWith')} items={worksWith} />
        <ListRow label={t('product.notCompatible')} items={notCompatibleWith} />
        <ListRow label={t('product.ports')} items={ports} />
        <SpecRows rows={rows} />
      </dl>
      {worksWith.length > 0 && <p className={styles.note}>{t('product.worksWithNote')}</p>}
    </section>
  )
}

function SpecRows({ rows }: { rows: SpecRow[] }) {
  const t = useT()
  return rows.map(({ label, value }) => <ListRow key={label} label={t(label)} items={[value]} />)
}

function ListRow({ label, items }: { label: string; items: string[] }) {
  if (items.length === 0) return null
  return (
    <div>
      <dt>{label}</dt>
      {items.map((item) => (
        <dd key={item}>
          <bdi>{item}</bdi>
        </dd>
      ))}
    </div>
  )
}

function Stars({ rating }: { rating: Review['rating'] }) {
  const t = useT()
  return (
    <p className={styles.stars}>
      <span className="visually-hidden">{t('product.stars', { n: rating })}</span>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} aria-hidden size={18} fill={star <= rating ? 'currentColor' : 'none'} />
      ))}
    </p>
  )
}
