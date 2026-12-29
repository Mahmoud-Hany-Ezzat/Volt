import type { ReviewSummary as Summary } from '@/data/reviewSummaries'
import { useLocale, useT } from '@/i18n/locale'
import styles from './ReviewSummary.module.css'

/** What reviewers liked and disliked, on whatever ground it is placed. */
export function ReviewSummary({ summary }: { summary: Summary }) {
  const locale = useLocale()
  const t = useT()
  return (
    <dl className={styles.summary}>
      <div>
        <dt>{t('product.liked')}</dt>
        <dd>{summary.liked[locale]}</dd>
      </div>
      {summary.disliked && (
        <div>
          <dt>{t('product.disliked')}</dt>
          <dd>{summary.disliked[locale]}</dd>
        </div>
      )}
    </dl>
  )
}
