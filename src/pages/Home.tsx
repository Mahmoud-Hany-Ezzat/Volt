import { useId } from 'react'
import { AskBox } from '@/components/AskBox'
import { CategorySign } from '@/components/CategorySign'
import { strings } from '@/i18n/strings'
import { useLocale, useT } from '@/i18n/locale'
import styles from './Home.module.css'

export function Home() {
  const locale = useLocale()
  const t = useT()
  const titleId = useId()
  const other = locale === 'ar' ? 'en' : 'ar'

  return (
    <div className={styles.storefront}>
      <div className={styles.stripOnly}>
        <CategorySign variant="strip" />
      </div>

      <div className={styles.shopfront}>
        <section className={styles.board} aria-labelledby={titleId}>
          <h1 id={titleId} className={styles.headline}>
            {t('brand.tagline')}
          </h1>
          <p className={styles.subline} lang={other} dir={other === 'ar' ? 'rtl' : 'ltr'}>
            {strings[other]['brand.tagline']}
          </p>

          <div className={styles.askBox}>
            <AskBox examples />
          </div>
        </section>

        <div className={styles.towerOnly}>
          <CategorySign variant="tower" />
        </div>
      </div>
    </div>
  )
}
