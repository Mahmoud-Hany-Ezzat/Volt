import { NavLink } from 'react-router'
import { categories } from '@/data/categories'
import { strings } from '@/i18n/strings'
import { useLocale, useT } from '@/i18n/locale'
import styles from './CategorySign.module.css'

/**
 * The shop's category sign. `tower` is the tall vertical sign beside the home
 * board on wide screens; `strip` is the same sign laid flat under the lintel.
 * Each name shows in the page language, with the other language beneath it,
 * like a real bilingual shop sign.
 */
export function CategorySign({ variant }: { variant: 'tower' | 'strip' }) {
  const locale = useLocale()
  const t = useT()
  const other = locale === 'ar' ? 'en' : 'ar'

  return (
    <nav className={`${styles.sign} ${styles[variant]} on-black`} aria-label={t('nav.categories')}>
      {variant === 'tower' && (
        <p className={styles.crown} aria-hidden>
          VOLT
        </p>
      )}
      <ul className={styles.list}>
        {categories.map((category) => (
          <li key={category.slug}>
            <NavLink
              to={`/${locale}/c/${category.slug}`}
              className={({ isActive, isPending }) => (isActive || isPending ? `${styles.item} ${styles.active}` : styles.item)}
            >
              <span className={styles.primary}>{t(category.label)}</span>
              <span className={styles.secondary} lang={other} dir={other === 'ar' ? 'rtl' : 'ltr'} aria-hidden>
                {strings[other][category.label]}
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
