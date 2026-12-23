import { Heart } from 'lucide-react'
import { setSaved, useWishlist } from '@/data/wishlist'
import type { Product } from '@/data/types'
import { useLocale, useT } from '@/i18n/locale'
import styles from './SaveButton.module.css'

/** Puts a product in the wishlist or takes it out. */
export function SaveButton({ product, onUnsave }: { product: Product; onUnsave?: () => void }) {
  const locale = useLocale()
  const t = useT()
  const saved = useWishlist().includes(product.slug)

  return (
    <button
      type="button"
      className={styles.save}
      aria-pressed={saved}
      onClick={() => {
        setSaved(product.slug, !saved)
        if (saved) onUnsave?.()
      }}
    >
      <Heart aria-hidden size={20} fill={saved ? 'currentColor' : 'none'} />
      {/* The spoken name stays the same; aria-pressed says whether it is saved. */}
      <span aria-hidden>{t(saved ? 'wishlist.saved' : 'wishlist.save')}</span>
      <span className="visually-hidden">{t('wishlist.saveName', { name: product.name[locale] })}</span>
    </button>
  )
}
