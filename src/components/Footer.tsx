import { useT } from '@/i18n/locale'
import styles from './Footer.module.css'

export function Footer() {
  const t = useT()

  return (
    <footer className={`${styles.footer} on-black`}>
      <div className={styles.inner}>
        <p className={styles.demo}>{t('footer.demo')}</p>
        <p className={styles.mark}>
          © {new Date().getFullYear()} {t('footer.rights')}
        </p>
      </div>
    </footer>
  )
}
