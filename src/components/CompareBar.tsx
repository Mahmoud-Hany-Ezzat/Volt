import { Link } from 'react-router'
import { useLocale, useT } from '@/i18n/locale'
import { compareSearch, MAX_PICKS } from '@/pages/compareQuery'
import styles from './CompareBar.module.css'

/** Stays in view while someone picks products to compare on a category page. */
export function CompareBar({ slugs, onClear }: { slugs: string[]; onClear: () => void }) {
  const locale = useLocale()
  const t = useT()
  if (slugs.length === 0) return null

  return (
    <div className={`${styles.bar} on-black`}>
      <p role="status">
        {t(slugs.length === 1 ? 'compare.pickAnother' : 'compare.picked', { n: slugs.length, max: MAX_PICKS })}
      </p>
      <button type="button" className={styles.clear} onClick={onClear}>
        {t('compare.clear')}
      </button>
      {slugs.length > 1 && (
        <Link to={`/${locale}/compare?${compareSearch(slugs)}`} className={styles.go}>
          {t('compare.go')}
        </Link>
      )}
    </div>
  )
}
