import { Link } from 'react-router'
import { useLocale, useT } from '@/i18n/locale'
import styles from './NotFound.module.css'

export function NotFound() {
  const locale = useLocale()
  const t = useT()

  return (
    <section className={styles.page}>
      <h1 className={styles.title}>{t('notFound.title')}</h1>
      <p>{t('notFound.body')}</p>
      <Link to={`/${locale}`} className={styles.back}>
        {t('notFound.back')}
      </Link>
    </section>
  )
}
