import { Link } from 'react-router'
import { useLocale, useT } from '@/i18n/locale'
import styles from './Stub.module.css'

/** Placeholder for pages built in later phases. Development only. */
export function Stub() {
  const locale = useLocale()
  const t = useT()

  return (
    <section className={styles.stub}>
      <h1 className={styles.title}>{t('stub.title')}</h1>
      <p>{t('stub.body')}</p>
      <Link to={`/${locale}`} className={styles.back}>
        {t('stub.back')}
      </Link>
    </section>
  )
}

export function NotFound() {
  const locale = useLocale()
  const t = useT()

  return (
    <section className={styles.stub}>
      <h1 className={styles.title}>{t('notFound.title')}</h1>
      <p>{t('notFound.body')}</p>
      <Link to={`/${locale}`} className={styles.back}>
        {t('stub.back')}
      </Link>
    </section>
  )
}
