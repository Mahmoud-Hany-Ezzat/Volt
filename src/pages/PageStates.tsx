import { isRouteErrorResponse, useRouteError } from 'react-router'
import { useT } from '@/i18n/locale'
import { NotFound } from './NotFound'
import styles from './Category.module.css'

/** Shown while the first page of a visit loads its products. */
export function PageSkeleton() {
  const t = useT()
  return (
    <div className={styles.page} role="status">
      <span className="visually-hidden">{t('category.loading')}</span>
      <div className={`${styles.board} ${styles.boardLoading}`} />
      <div className={styles.bandsLoading} />
    </div>
  )
}

/** Shown when products fail to load, or the category or product doesn't exist. */
export function LoadError() {
  const error = useRouteError()
  const t = useT()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />

  return (
    <div className={styles.page}>
      <div className={styles.message} role="alert">
        <h1>{t('error.title')}</h1>
        <p>{t('error.body')}</p>
        <button type="button" className={styles.action} onClick={() => window.location.reload()}>
          {t('error.retry')}
        </button>
      </div>
    </div>
  )
}
