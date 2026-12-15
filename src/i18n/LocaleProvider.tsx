import { useEffect, type ReactNode } from 'react'
import { LocaleContext, STORAGE_KEY } from './locale'
import type { Locale } from './strings'

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  useEffect(() => {
    const html = document.documentElement
    html.lang = locale
    html.dir = locale === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem(STORAGE_KEY, locale)
  }, [locale])

  return <LocaleContext value={locale}>{children}</LocaleContext>
}
