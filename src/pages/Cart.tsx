import { useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { ProductPicture } from '@/components/ProductPicture'
import { RemovedNotice } from '@/components/RemovedNotice'
import { Stock } from '@/components/Stock'
import { setQuantity, useCart } from '@/data/cart'
import type { Product } from '@/data/types'
import { formatPrice, useLocale, useT, useTitle } from '@/i18n/locale'
import type { loadCart } from './cartQuery'
import { useLoadMissing } from './useLoadMissing'
import styles from './Cart.module.css'

export function Cart() {
  const products = useLoaderData<typeof loadCart>()
  const cart = useCart()
  const locale = useLocale()
  const t = useT()
  const [removed, setRemoved] = useState<{ product: Product; quantity: number }>()
  useTitle(t('nav.cart'))
  useLoadMissing(
    cart.map(({ slug }) => slug),
    products,
  )

  const lines = cart.flatMap(({ slug, quantity }) => {
    const product = products.find((candidate) => candidate.slug === slug)
    return product ? [{ product, quantity }] : []
  })
  const total = lines.reduce(
    (sum, { product, quantity }) => sum + (product.offer.stock > 0 ? product.offer.priceEgp * quantity : 0),
    0,
  )

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{t('nav.cart')}</h1>

      <div role="status">
        {removed && (
          <RemovedNotice
            key={removed.product.slug}
            message={t('cart.removed', { name: removed.product.name[locale] })}
            onUndo={() => {
              setQuantity(removed.product.slug, removed.quantity)
              setRemoved(undefined)
            }}
          />
        )}
      </div>

      {lines.length === 0 ? (
        <div className={styles.empty}>
          <h2>{t('cart.emptyTitle')}</h2>
          <p>{t('cart.emptyBody')}</p>
          <Link to={`/${locale}`} className={styles.action}>
            {t('cart.emptyAction')}
          </Link>
        </div>
      ) : (
        <div className={styles.layout}>
          <ul className={styles.lines}>
            {lines.map(({ product, quantity }) => (
              <li key={product.slug}>
                <Line
                  product={product}
                  quantity={quantity}
                  onRemove={() => {
                    setQuantity(product.slug, 0)
                    setRemoved({ product, quantity })
                  }}
                />
              </li>
            ))}
          </ul>

          <section aria-labelledby="total" className={styles.summary}>
            <h2 id="total">{t('cart.total')}</h2>
            <p className={`${styles.plate} price`} aria-live="polite">
              {formatPrice(total, locale)}
            </p>
            <p>{t('cart.noDelivery')}</p>
            <p>{t('cart.noCheckout')}</p>
          </section>
        </div>
      )}
    </div>
  )
}

function Line({ product, quantity, onRemove }: { product: Product; quantity: number; onRemove: () => void }) {
  const locale = useLocale()
  const t = useT()
  const name = product.name[locale]
  const { priceEgp, stock } = product.offer
  const soldOut = stock === 0

  return (
    <article className={soldOut ? `${styles.line} ${styles.soldOut}` : styles.line}>
      <div className={styles.picture}>
        <ProductPicture product={product} />
      </div>
      <div className={styles.about}>
        <h2 className={styles.name}>
          <Link to={`/${locale}/p/${product.slug}`}>{name}</Link>
        </h2>
        <p className={styles.unit}>
          <span className="price">{t('cart.each', { price: formatPrice(priceEgp, locale) })}</span>
          <strong>
            <Stock count={stock} />
          </strong>
        </p>
      </div>
      <div className={styles.controls}>
        {!soldOut && (
          <div role="group" aria-label={t('cart.quantity', { name })} className={styles.stepper}>
            <button
              type="button"
              aria-label={t('cart.less')}
              aria-disabled={quantity <= 1}
              onClick={() => quantity > 1 && setQuantity(product.slug, quantity - 1)}
            >
              <Minus aria-hidden size={18} />
            </button>
            <output>{quantity}</output>
            <button
              type="button"
              aria-label={t('cart.more')}
              aria-disabled={quantity >= stock}
              onClick={() => quantity < stock && setQuantity(product.slug, quantity + 1)}
            >
              <Plus aria-hidden size={18} />
            </button>
          </div>
        )}
        <button type="button" className={styles.remove} aria-label={t('cart.removeName', { name })} onClick={onRemove}>
          <Trash2 aria-hidden size={18} />
          {t('cart.remove')}
        </button>
        {!soldOut && <p className={`${styles.lineTotal} price`}>{formatPrice(priceEgp * quantity, locale)}</p>}
      </div>
    </article>
  )
}
