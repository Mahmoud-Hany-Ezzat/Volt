import { createContext, use, useEffect } from 'react'
import { strings, type Locale, type StringKey } from './strings'

export const STORAGE_KEY = 'volt.locale'

export const LocaleContext = createContext<Locale | null>(null)

export function useLocale(): Locale {
  const locale = use(LocaleContext)
  if (!locale) throw new Error('useLocale must be used inside <LocaleProvider>')
  return locale
}

export function useT() {
  const locale = useLocale()
  return (key: StringKey, values: Record<string, string | number> = {}) =>
    strings[locale][key].replace(/\{(\w+)\}/g, (slot, name: string) => String(values[name] ?? slot))
}

export type Translate = ReturnType<typeof useT>

/** Names the browser tab after the page, and gives the name back on leaving. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | Volt`
    return () => {
      document.title = 'Volt'
    }
  }, [title])
}

/** The saved language, else the browser's, else Arabic. */
export function preferredLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'ar' || saved === 'en') return saved
  return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'ar'
}

/**
 * Prices use Western digits in both languages (1,299 not ١٬٢٩٩).
 * Change `nu-latn` to `nu-arab` here to switch Arabic pages to Arabic-Indic digits.
 */
export function formatPrice(amount: number, locale: Locale): string {
  const tag = locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-EG'
  return new Intl.NumberFormat(tag, {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 0,
  }).format(amount)
}
