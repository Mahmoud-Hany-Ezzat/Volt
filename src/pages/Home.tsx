import { useId, useRef, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { CategorySign } from '@/components/CategorySign'
import { strings, type StringKey } from '@/i18n/strings'
import { useLocale, useT } from '@/i18n/locale'
import styles from './Home.module.css'

const examples: StringKey[] = ['home.example1', 'home.example2', 'home.example3']

export function Home() {
  const locale = useLocale()
  const t = useT()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()
  const other = locale === 'ar' ? 'en' : 'ar'

  function ask(query: string) {
    const q = query.trim()
    if (!q) {
      inputRef.current?.focus()
      return
    }
    navigate(`/${locale}/search?q=${encodeURIComponent(q)}`)
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    ask(inputRef.current?.value ?? '')
  }

  return (
    <div className={styles.storefront}>
      <div className={styles.stripOnly}>
        <CategorySign variant="strip" />
      </div>

      <div className={styles.shopfront}>
        <section className={styles.board} aria-labelledby={`${inputId}-title`}>
          <h1 id={`${inputId}-title`} className={styles.headline}>
            {t('brand.tagline')}
          </h1>
          <p className={styles.subline} lang={other} dir={other === 'ar' ? 'rtl' : 'ltr'}>
            {strings[other]['brand.tagline']}
          </p>

          <form role="search" className={styles.ask} onSubmit={onSubmit}>
            <label htmlFor={inputId} className="visually-hidden">
              {t('home.askLabel')}
            </label>
            <input
              ref={inputRef}
              id={inputId}
              name="q"
              type="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder={t('home.askPlaceholder')}
              className={styles.askInput}
            />
            <button type="submit" className={styles.askButton}>
              {t('home.askButton')}
            </button>
          </form>

          <div className={styles.examples}>
            <span className={styles.examplesLabel}>{t('home.examples')}</span>
            <ul className={styles.exampleList}>
              {examples.map((key) => (
                <li key={key}>
                  <button type="button" className={styles.example} onClick={() => ask(t(key))}>
                    {t(key)}
                    <ArrowUpRight aria-hidden size={16} strokeWidth={2.25} className={styles.exampleIcon} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className={styles.towerOnly}>
          <CategorySign variant="tower" />
        </div>
      </div>
    </div>
  )
}
