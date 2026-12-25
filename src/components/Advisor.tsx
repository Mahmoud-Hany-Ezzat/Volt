import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useMatch } from 'react-router'
import { SendHorizontal, X } from 'lucide-react'
import type { Answer } from '@/data/advisor'
import { getProducts } from '@/data/catalog'
import type { Product } from '@/data/types'
import type { StringKey } from '@/i18n/strings'
import { useLocale, useT } from '@/i18n/locale'
import { PICK } from '@/pages/compareQuery'
import { AdvisorAnswer } from './AdvisorAnswer'
import { useAdvisor } from './advisorContext'
import styles from './Advisor.module.css'

interface Exchange {
  id: number
  question: string
  /** The page it was asked on, which is what "it" refers to. */
  page: string
  answer?: Answer | 'failed'
}

/** The same breakpoint as the stylesheet: below it the panel fills the screen. */
const FULL_SCREEN = '(max-width: 47.99rem)'

/** The advisor: beside the page on wide screens, over the whole screen on phones. */
export default function Advisor() {
  const { isOpen, close } = useAdvisor()
  const locale = useLocale()
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const latest = useRef<HTMLLIElement>(null)
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const viewed = useViewedProducts()
  const { pathname, search } = useLocation()
  // The same page in the other language is still the same page.
  const page = pathname.replace(/^\/\w+/, '') + search

  useEffect(() => {
    const panel = dialog.current
    if (!panel || panel.open === isOpen) return
    if (!isOpen) panel.close()
    else if (window.matchMedia(FULL_SCREEN).matches) panel.showModal()
    else {
      panel.show()
      input.current?.focus()
    }
  }, [isOpen])

  // Start reading at the question, not at the end of a long answer.
  const settled = exchanges.at(-1)?.answer !== undefined
  useEffect(() => {
    latest.current?.scrollIntoView({ block: 'start' })
  }, [exchanges.length, settled])

  async function ask(question: string) {
    const id = (exchanges.at(-1)?.id ?? 0) + 1
    // Follow-up questions build on the last answer that said something, from this page.
    const last = exchanges.findLast(
      (exchange) => typeof exchange.answer === 'object' && !['unknown', 'policy'].includes(exchange.answer.type),
    )
    const lastAnswer = typeof last?.answer === 'object' ? last.answer : undefined
    // On a page of its own, a product takes over from the one discussed before.
    const carried = last?.page === page || viewed.length === 0 ? lastAnswer : undefined
    setExchanges([...exchanges, { id, question, page }])

    let answer: Exchange['answer']
    try {
      const { askAdvisor } = await import('@/data/advisor')
      answer = await askAdvisor(question, { onScreen: viewed.map(({ slug }) => slug), last: carried })
    } catch {
      answer = 'failed'
    }
    setExchanges((current) => current.map((exchange) => (exchange.id === id ? { ...exchange, answer } : exchange)))
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const question = input.current?.value.trim()
    if (question) {
      input.current!.value = ''
      void ask(question)
    }
    input.current?.focus()
  }

  const lastAnswer = exchanges.at(-1)?.answer
  const suggestions = suggest(viewed, typeof lastAnswer === 'object' ? lastAnswer : undefined).filter(
    (key) => !exchanges.some(({ question, page: askedOn }) => question === t(key) && askedOn === page),
  )

  return (
    <dialog
      ref={dialog}
      className={styles.panel}
      aria-labelledby="advisor-title"
      onClose={close}
      onKeyDown={(event) => {
        // Browsers only do this for full-screen dialogs.
        if (event.key === 'Escape') close()
      }}
    >
      <header className={styles.board}>
        <h2 id="advisor-title">{t('advisor.title')}</h2>
        <button type="button" className={styles.close} aria-label={t('advisor.close')} onClick={close}>
          <X aria-hidden size={24} />
        </button>
        <p>{t('advisor.demo')}</p>
      </header>

      <div className={styles.talk}>
        {viewed.length > 0 && (
          <p className={styles.viewing}>
            <strong>{t('advisor.viewing')}</strong> {viewed.map(({ name }) => name[locale]).join(' + ')}
          </p>
        )}
        {exchanges.length === 0 && <p>{t(viewed.length > 0 ? 'advisor.helloProduct' : 'advisor.hello')}</p>}

        <ol role="log" aria-label={t('advisor.title')} className={styles.exchanges}>
          {exchanges.map(({ id, question, answer }, index) => (
            <li key={id} ref={index === exchanges.length - 1 ? latest : undefined}>
              <p className={styles.question} dir="auto">
                <span className="visually-hidden">{t('advisor.you')} </span>
                {question}
              </p>
              {answer && (
                <div className={`${styles.answer} on-black`}>
                  <span className="visually-hidden">{t('advisor.answer')} </span>
                  {answer === 'failed' ? (
                    <p>{t('advisor.failed')}</p>
                  ) : (
                    <AdvisorAnswer
                      answer={answer}
                      onFollow={() => {
                        // On phones the panel would hide the page it just opened.
                        if (window.matchMedia(FULL_SCREEN).matches) close()
                      }}
                    />
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>

        {suggestions.length > 0 && (
          <ul aria-label={t('advisor.suggestions')} className={styles.suggestions}>
            {suggestions.map((key) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => {
                    void ask(t(key))
                    // The button leaves the list once asked.
                    if (!window.matchMedia(FULL_SCREEN).matches) input.current?.focus()
                    else dialog.current?.focus()
                  }}
                >
                  {t(key)}
                </button>
              </li>
            ))}
          </ul>
        )}
        {exchanges.length > 0 && (
          <button
            type="button"
            className={styles.clear}
            onClick={() => {
              setExchanges([])
              input.current?.focus()
            }}
          >
            {t('advisor.clear')}
          </button>
        )}
      </div>

      <form className={styles.form} onSubmit={onSubmit}>
        <input
          ref={input}
          type="text"
          enterKeyHint="send"
          autoComplete="off"
          maxLength={200}
          dir="auto"
          aria-label={t('advisor.label')}
          placeholder={t('advisor.placeholder')}
        />
        <button type="submit" aria-label={t('advisor.send')}>
          <SendHorizontal aria-hidden size={22} />
        </button>
      </form>
    </dialog>
  )
}

/** The product on a product page, or the ones on the compare page. */
function useViewedProducts(): Product[] {
  const slug = useMatch('/:lang/p/:slug')?.params.slug
  const isCompare = useMatch('/:lang/compare') !== null
  const { search } = useLocation()
  const key = slug ?? (isCompare ? new URLSearchParams(search).getAll(PICK).join(' ') : '')
  const [loaded, setLoaded] = useState<{ key: string; products: Product[] }>()

  useEffect(() => {
    if (!key) return
    let isCurrent = true
    getProducts(key.split(' ')).then(
      (products) => isCurrent && setLoaded({ key, products }),
      // Without them the advisor still works; it just needs a product's name.
      () => {},
    )
    return () => {
      isCurrent = false
    }
  }, [key])

  return loaded && loaded.key === key ? loaded.products : []
}

const productQuestions: StringKey[] = ['advisor.askCatch', 'advisor.askReviews', 'advisor.askCheaper']

/** Questions worth asking next. */
function suggest(viewed: Product[], answer: Answer | undefined): StringKey[] {
  if (answer?.type === 'product' || answer?.type === 'policy') {
    return answer.type === 'product' || viewed.length === 1 ? productQuestions : []
  }
  if (answer?.type === 'compare') return []
  if (answer?.type === 'others') return answer.others.length > 0 ? ['advisor.askWhich'] : []
  if (answer?.type === 'picks') {
    const asked = new Set(answer.needs.map(({ type }) => type))
    const canCompare = answer.matches.length + answer.close.length > 1
    return [...(asked.has('cheap') ? [] : ['advisor.askCheapest' as const]), ...(canCompare ? ['advisor.askWhich' as const] : [])]
  }
  if (viewed.length === 1) return productQuestions
  if (viewed.length > 1) return ['advisor.askWhich']
  return ['home.example1', 'home.example2', 'home.example3']
}
