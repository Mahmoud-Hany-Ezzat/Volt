import { Link, useLocation } from 'react-router'
import { Heart, LifeBuoy, MessageCircleQuestionMark, Search, ShoppingBag } from 'lucide-react'
import { useCart } from '@/data/cart'
import { useWishlist } from '@/data/wishlist'
import { useLocale, useT } from '@/i18n/locale'
import { useAdvisor } from './advisorContext'
import { Logo } from './Logo'
import styles from './Lintel.module.css'

/** The black strip above the shop sign: brand, utilities and the language switch. */
export function Lintel() {
  const locale = useLocale()
  const t = useT()
  const cartCount = useCart().reduce((sum, { quantity }) => sum + quantity, 0)
  const savedCount = useWishlist().length
  const { pathname, search } = useLocation()
  const advisor = useAdvisor()
  const otherLocale = locale === 'ar' ? 'en' : 'ar'
  const switchedPath = pathname.replace(/^\/(ar|en)(?=\/|$)/, `/${otherLocale}`) + search

  return (
    <header className={`${styles.lintel} on-black`}>
      <div className={styles.inner}>
        <Link to={`/${locale}`} className={styles.brand} aria-label={t('nav.home')}>
          <Logo />
        </Link>

        <nav className={styles.utilities} aria-label={locale === 'ar' ? 'روابط سريعة' : 'Quick links'}>
          <Link to={`/${locale}/search`} className={styles.utility}>
            <Search aria-hidden size={20} strokeWidth={2} />
            <span className={styles.utilityLabel}>{t('nav.search')}</span>
          </Link>
          <button type="button" className={styles.utility} aria-expanded={advisor.isOpen} onClick={advisor.toggle}>
            <MessageCircleQuestionMark aria-hidden size={20} strokeWidth={2} />
            <span className={styles.utilityLabel}>{t('nav.advisor')}</span>
          </button>
          <Link to={`/${locale}/help`} className={`${styles.utility} ${styles.wideOnly}`}>
            <LifeBuoy aria-hidden size={20} strokeWidth={2} />
            <span className={styles.utilityLabel}>{t('nav.help')}</span>
          </Link>
          <Link to={`/${locale}/wishlist`} className={styles.utility}>
            <Heart aria-hidden size={20} strokeWidth={2} />
            <span className={styles.utilityLabel}>{t('nav.wishlist')}</span>
            {savedCount > 0 && <span className={styles.count}>{savedCount}</span>}
          </Link>
          <Link to={`/${locale}/cart`} className={styles.utility}>
            <ShoppingBag aria-hidden size={20} strokeWidth={2} />
            <span className={styles.utilityLabel}>{t('nav.cart')}</span>
            {cartCount > 0 && <span className={styles.count}>{cartCount}</span>}
          </Link>
          <Link
            to={switchedPath}
            className={styles.language}
            lang={otherLocale}
            hrefLang={otherLocale}
            aria-label={t('nav.switchLanguageLabel')}
          >
            {t('nav.switchLanguage')}
          </Link>
        </nav>
      </div>
    </header>
  )
}
