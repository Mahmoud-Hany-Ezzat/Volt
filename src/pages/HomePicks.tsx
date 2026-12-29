import { use } from 'react'
import { Link } from 'react-router'
import { ProductPicture } from '@/components/ProductPicture'
import { getPicksForUse } from '@/data/catalog'
import { homeUses } from '@/data/homeUses'
import type { Product } from '@/data/types'
import { formatPrice, useLocale, useT } from '@/i18n/locale'
import { keySpecs } from '@/i18n/productSpecs'
import styles from './HomePicks.module.css'

const loading = Promise.all(homeUses.map(async (useCase) => ({ useCase, products: await getPicksForUse(useCase) }))).catch(
  () => [],
)

/** A few products for each common use, for shoppers who would rather look than ask. */
export default function HomePicks() {
  const groups = use(loading)
  const locale = useLocale()
  const t = useT()
  if (groups.length === 0) return null

  return (
    <section aria-labelledby="picks">
      <h2 id="picks" className={styles.title}>
        {t('home.picks')}
      </h2>
      <p className={styles.note}>{t('home.picksNote')}</p>
      <div className={styles.groups}>
        {groups.map(({ useCase, products }) => {
          const name = t(`home.for.${useCase}`)
          return (
            <section key={useCase} aria-labelledby={`for-${useCase}`} className={styles.group}>
              <div className={`${styles.sign} on-black`}>
                <h3 id={`for-${useCase}`}>{name}</h3>
                <Link to={`/${locale}/search?${new URLSearchParams({ q: name })}`}>
                  {t('home.seeAll')} <span className="visually-hidden">{name}</span>
                </Link>
              </div>
              <ul>
                {products.map((product) => (
                  <Pick key={product.slug} product={product} />
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </section>
  )
}

function Pick({ product }: { product: Product }) {
  const locale = useLocale()
  const t = useT()
  return (
    <li className={styles.pick}>
      <div className={styles.picture}>
        <ProductPicture product={product} />
      </div>
      <div className={styles.about}>
        <Link to={`/${locale}/p/${product.slug}`} className={styles.name}>
          {product.name[locale]}
        </Link>
        <dl className={styles.specs}>
          {keySpecs(product, t)
            .slice(0, 2)
            .map(({ label, value }) => (
              <div key={label}>
                <dt>{t(label)}:</dt>
                <dd>
                  <bdi>{value}</bdi>
                </dd>
              </div>
            ))}
        </dl>
        <p className={`${styles.plate} price`}>{formatPrice(product.offer.priceEgp, locale)}</p>
      </div>
    </li>
  )
}
