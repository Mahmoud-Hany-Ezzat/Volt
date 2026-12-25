import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Star } from 'lucide-react'
import { getRating } from '@/data/catalog'
import type { Product } from '@/data/types'
import { keySpecs } from '@/i18n/productSpecs'
import { formatPrice, useLocale, useT } from '@/i18n/locale'
import { ProductPicture } from './ProductPicture'
import { SaveButton } from './SaveButton'
import { Stock } from './Stock'
import styles from './ProductBand.module.css'

/** One product as a full-width sign band: its picture, what it is, the catch, and the price plate. */
export function ProductBand({
  product,
  heading: Heading = 'h2',
  rank,
  note,
  compare,
  onUnsave,
}: {
  product: Product
  heading?: 'h2' | 'h3'
  /** The product's place in a ranked list, painted on its board. */
  rank?: number
  /** A line above the description, such as why the product fits a search. */
  note?: ReactNode
  /** Adds a checkbox for picking the product to compare. */
  compare?: { checked: boolean; disabled: boolean; onChange: () => void }
  /** Called after the visitor takes the product out of the wishlist. */
  onUnsave?: () => void
}) {
  const locale = useLocale()
  const t = useT()
  const rating = getRating(product)
  const { priceEgp, stock } = product.offer
  const soldOut = stock === 0

  return (
    <article className={soldOut ? `${styles.band} ${styles.soldOut}` : styles.band}>
      <div className={styles.picture}>
        {rank !== undefined && (
          <span className={styles.rank} aria-hidden>
            {rank}
          </span>
        )}
        <ProductPicture product={product} />
      </div>
      <Heading className={styles.name}>
        <Link to={`/${locale}/p/${product.slug}`} className={styles.link}>
          {product.name[locale]}
        </Link>
      </Heading>
      <div className={styles.about}>
        {note}
        <p className={styles.description}>{product.description[locale]}</p>
        <dl className={styles.specs}>
          {keySpecs(product, t).map(({ label, value }) => (
            <div key={label}>
              <dt>{t(label)}</dt>
              <dd>
                <bdi>{value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        <p className={styles.catch}>
          <strong>{t('product.goodToKnow')}:</strong> {product.goodToKnow[locale]}
        </p>
      </div>

      <div className={styles.offer}>
        <p className={`${styles.plate} price`}>{formatPrice(priceEgp, locale)}</p>
        <p className={styles.stock}>
          <Stock count={stock} />
        </p>
        {rating && (
          <p className={styles.rating}>
            <Star aria-hidden size={16} fill="currentColor" />
            <span aria-hidden>
              {rating.average.toFixed(1)} ({rating.count})
            </span>
            <span className="visually-hidden">{t('product.rating', rating)}</span>
          </p>
        )}
        {compare && (
          <label className={styles.compare}>
            <input type="checkbox" {...compare} />
            {t('compare.pick')}
            <span className="visually-hidden">{product.name[locale]}</span>
          </label>
        )}
        <SaveButton product={product} onUnsave={onUnsave} />
      </div>
    </article>
  )
}
