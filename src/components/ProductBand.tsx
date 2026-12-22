import { Link } from 'react-router'
import { Star } from 'lucide-react'
import { getRating } from '@/data/catalog'
import type { Product } from '@/data/types'
import { keySpecs } from '@/i18n/keySpecs'
import { formatPrice, useLocale, useT } from '@/i18n/locale'
import { ProductPicture } from './ProductPicture'
import styles from './ProductBand.module.css'

const LOW_STOCK = 5

/** One product as a full-width sign band: its picture, what it is, the catch, and the price plate. */
export function ProductBand({ product }: { product: Product }) {
  const locale = useLocale()
  const t = useT()
  const rating = getRating(product)
  const { priceEgp, stock } = product.offer
  const soldOut = stock === 0

  return (
    <article className={soldOut ? `${styles.band} ${styles.soldOut}` : styles.band}>
      <div className={styles.picture}>
        <ProductPicture product={product} />
      </div>
      <h2 className={styles.name}>
        <Link to={`/${locale}/p/${product.slug}`} className={styles.link}>
          {product.name[locale]}
        </Link>
      </h2>
      <div className={styles.about}>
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
          {soldOut
            ? t('product.soldOut')
            : stock <= LOW_STOCK
              ? t('product.lowStock', { n: stock })
              : t('product.inStock')}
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
      </div>
    </article>
  )
}
