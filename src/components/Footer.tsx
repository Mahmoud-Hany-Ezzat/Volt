import { Link } from 'react-router'
import { useLocale, useT } from '@/i18n/locale'
import styles from './Footer.module.css'

export function Footer() {
  const locale = useLocale()
  const t = useT()

  return (
    <footer className={`${styles.footer} on-black`}>
      <div className={styles.inner}>
        <p className={styles.demo}>{t('footer.demo')}</p>
        <Link to={`/${locale}/help`} className={styles.help}>
          {t('nav.help')}
        </Link>
        <p className={styles.mark}>
          © {new Date().getFullYear()} {t('footer.rights')}
        </p>
      </div>
    </footer>
  )
}
