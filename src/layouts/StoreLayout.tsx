import { lazy, Suspense, useMemo, useState } from 'react'
import { Navigate, Outlet, ScrollRestoration, useMatch, useParams } from 'react-router'
import { AdvisorContext } from '@/components/advisorContext'
import { CategorySign } from '@/components/CategorySign'
import { Footer } from '@/components/Footer'
import { Lintel } from '@/components/Lintel'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { isLocale } from '@/i18n/strings'
import { preferredLocale } from '@/i18n/locale'
import styles from './StoreLayout.module.css'

/** Loaded when it is first opened. */
const Advisor = lazy(() => import('@/components/Advisor'))

/** Every storefront page: lintel, category strip, page, footer. Home places its own sign. */
export function StoreLayout() {
  const { lang } = useParams()
  const isHome = useMatch('/:lang') !== null
  // The panel stays in place once opened, so closing it or changing page keeps the conversation.
  const [advisor, setAdvisor] = useState<'unopened' | 'open' | 'closed'>('unopened')
  const isOpen = advisor === 'open'
  const context = useMemo(
    () => ({
      isOpen,
      open: () => setAdvisor('open'),
      close: () => setAdvisor('closed'),
      toggle: () => setAdvisor(isOpen ? 'closed' : 'open'),
    }),
    [isOpen],
  )

  if (!isLocale(lang)) return <Navigate to={`/${preferredLocale()}`} replace />

  return (
    <LocaleProvider locale={lang}>
      <AdvisorContext value={context}>
        <div className={isOpen ? `${styles.page} ${styles.beside}` : styles.page}>
          <Lintel />
          {!isHome && <CategorySign variant="strip" />}
          <main id="main" className={styles.main}>
            <Outlet />
          </main>
          <Footer />
          {/* Every fresh load has the key 'default'; use the path so pages don't share a position. */}
          <ScrollRestoration getKey={({ key, pathname }) => (key === 'default' ? pathname : key)} />
        </div>
        {advisor !== 'unopened' && (
          <Suspense>
            <Advisor />
          </Suspense>
        )}
      </AdvisorContext>
    </LocaleProvider>
  )
}

/** "/" sends visitors to their saved or browser language. */
export function LocaleRedirect() {
  return <Navigate to={`/${preferredLocale()}`} replace />
}
