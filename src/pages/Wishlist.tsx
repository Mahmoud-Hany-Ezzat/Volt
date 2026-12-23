import { useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { ProductBand } from '@/components/ProductBand'
import { RemovedNotice } from '@/components/RemovedNotice'
import { categories } from '@/data/categories'
import type { Product } from '@/data/types'
import { setSaved, useWishlist } from '@/data/wishlist'
import { useLocale, useT, useTitle } from '@/i18n/locale'
import { useLoadMissing } from './useLoadMissing'
import type { loadWishlist } from './wishlistQuery'
import styles from './Wishlist.module.css'

export function Wishlist() {
  const loaded = useLoaderData<typeof loadWishlist>()
  const slugs = useWishlist()
  const locale = useLocale()
  const t = useT()
  const [removed, setRemoved] = useState<Product>()
  useTitle(t('nav.wishlist'))
  useLoadMissing(slugs, loaded)

  const products = slugs.flatMap((slug) => loaded.find((product) => product.slug === slug) ?? [])

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{t('nav.wishlist')}</h1>

      <div role="status">
        {removed && !slugs.includes(removed.slug) && (
          <RemovedNotice
            key={removed.slug}
            message={t('wishlist.removed', { name: removed.name[locale] })}
            onUndo={() => setSaved(removed.slug, true)}
          />
        )}
      </div>

      {products.length > 0 ? (
        <>
          <p className={styles.note}>
            {t('wishlist.device')} {t('category.demo')}
          </p>
          <ul className={styles.bands}>
            {products.map((product) => (
              <li key={product.slug}>
                <ProductBand product={product} onUnsave={() => setRemoved(product)} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className={styles.empty}>
          <h2>{t('wishlist.emptyTitle')}</h2>
          <p>{t('wishlist.emptyBody')}</p>
          <ul>
            {categories.map(({ slug, label }) => (
              <li key={slug}>
                <Link to={`/${locale}/c/${slug}`}>{t(label)}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
