import { useId, useRef } from 'react'
import { Form, Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import type { StringKey } from '@/i18n/strings'
import { useLocale, useT } from '@/i18n/locale'
import styles from './AskBox.module.css'

const exampleKeys: StringKey[] = ['home.example1', 'home.example2', 'home.example3']

/** The ask field, with optional example questions. Opens the search page. */
export function AskBox({ query = '', examples = false }: { query?: string; examples?: boolean }) {
  const locale = useLocale()
  const t = useT()
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const action = `/${locale}/search`

  return (
    <>
      <Form
        role="search"
        action={action}
        className={styles.ask}
        onSubmit={(event) => {
          if (input.current?.value.trim()) return
          event.preventDefault()
          input.current?.focus()
        }}
      >
        <label htmlFor={id} className="visually-hidden">
          {t('home.askLabel')}
        </label>
        <input
          // A new search from an example or the back button replaces what was typed.
          key={query}
          ref={input}
          id={id}
          name="q"
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          maxLength={200}
          defaultValue={query}
          dir={query ? 'auto' : undefined}
          placeholder={t('home.askPlaceholder')}
          className={styles.askInput}
        />
        <button type="submit" className={styles.askButton}>
          {t('home.askButton')}
        </button>
      </Form>

      {examples && (
        <div className={styles.examples}>
          <span className={styles.examplesLabel}>{t('home.examples')}</span>
          <ul className={styles.exampleList}>
            {exampleKeys.map((key) => (
              <li key={key}>
                <Link to={`${action}?${new URLSearchParams({ q: t(key) })}`} className={styles.example}>
                  {t(key)}
                  <ArrowUpRight aria-hidden size={16} strokeWidth={2.25} className={styles.exampleIcon} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
