import { Link } from 'react-router'
import { ShoppingBag } from 'lucide-react'
import { setQuantity, useCart } from '@/data/cart'
import type { Product } from '@/data/types'
import { useLocale, useT } from '@/i18n/locale'
import styles from './AddToCart.module.css'

/** Adds one, up to the stock we have, and says what is already in the cart. */
export function AddToCart({ product }: { product: Product }) {
  const locale = useLocale()
  const t = useT()
  const inCart = useCart().find(({ slug }) => slug === product.slug)?.quantity ?? 0
  const { stock } = product.offer
  if (stock === 0) return null

  const allInCart = inCart >= stock
  return (
    <div className={styles.row}>
      <button
        type="button"
        className={styles.add}
        // Stays focusable, so keyboard users don't lose their place on the last one.
        aria-disabled={allInCart}
        onClick={() => !allInCart && setQuantity(product.slug, inCart + 1)}
      >
        <ShoppingBag aria-hidden size={20} />
        {t('cart.add')}
      </button>
      <p role="status">
        {inCart > 0 && t(allInCart ? 'cart.allInCart' : 'cart.inCart', { n: inCart })}
      </p>
      {inCart > 0 && (
        <Link to={`/${locale}/cart`} className={styles.open}>
          {t('cart.open')}
        </Link>
      )}
    </div>
  )
}
