import { Navigate, Outlet, ScrollRestoration, useMatch, useParams } from 'react-router'
import { CategorySign } from '@/components/CategorySign'
import { Footer } from '@/components/Footer'
import { Lintel } from '@/components/Lintel'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { isLocale } from '@/i18n/strings'
import { preferredLocale } from '@/i18n/locale'
import styles from './StoreLayout.module.css'

/** Every storefront page: lintel, category strip, page, footer. Home places its own sign. */
export function StoreLayout() {
  const { lang } = useParams()
  const isHome = useMatch('/:lang') !== null

  if (!isLocale(lang)) return <Navigate to={`/${preferredLocale()}`} replace />

  return (
    <LocaleProvider locale={lang}>
      <div className={styles.page}>
        <Lintel />
        {!isHome && <CategorySign variant="strip" />}
        <main id="main" className={styles.main}>
          <Outlet />
        </main>
        <Footer />
        {/* Every fresh load has the key 'default'; use the path so pages don't share a position. */}
        <ScrollRestoration getKey={({ key, pathname }) => (key === 'default' ? pathname : key)} />
      </div>
    </LocaleProvider>
  )
}

/** "/" sends visitors to their saved or browser language. */
export function LocaleRedirect() {
  return <Navigate to={`/${preferredLocale()}`} replace />
}
