import { Link, useLocation } from 'react-router'
import { useAdvisor } from '@/components/advisorContext'
import { policyTopics } from '@/data/policy'
import { useLocale, useT, useTitle } from '@/i18n/locale'
import styles from './Help.module.css'

/** How buying will work, and how to use the site. The advisor answers from the same policy text. */
export function Help() {
  const locale = useLocale()
  const t = useT()
  const advisor = useAdvisor()
  const { hash } = useLocation()
  useTitle(t('nav.help'))

  return (
    <div className={styles.page}>
      <div className={styles.board}>
        <h1>{t('nav.help')}</h1>
        <ul>
          {policyTopics.map((topic) => (
            <li key={topic}>
              <Link to={`#${topic}`}>{t(`help.${topic}`)}</Link>
            </li>
          ))}
          <li>
            <Link to="#using">{t('help.using')}</Link>
          </li>
        </ul>
      </div>

      <section aria-labelledby="buying" className={styles.group}>
        <h2 id="buying">{t('help.buying')}</h2>
        <p className={styles.note}>{t('policy.notOpen')}</p>
        <div className={styles.topics}>
          {policyTopics.map((topic) => (
            <section key={topic} aria-labelledby={topic} className={hash === `#${topic}` ? styles.asked : undefined}>
              <h3 id={topic}>{t(`help.${topic}`)}</h3>
              <p>{t(`policy.${topic}`)}</p>
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby="using" className={styles.group}>
        <h2 id="using">{t('help.using')}</h2>
        <div className={styles.topics}>
          <section>
            <h3>{t('help.search')}</h3>
            <p>{t('help.searchBody')}</p>
            <Link to={`/${locale}/search`} className={styles.action}>
              {t('help.searchLink')}
            </Link>
          </section>
          <section>
            <h3>{t('help.advisor')}</h3>
            <p>{t('help.advisorBody')}</p>
            <button type="button" className={styles.action} onClick={advisor.open}>
              {t('help.advisorLink')}
            </button>
          </section>
          {(['compare', 'saved', 'data'] as const).map((topic) => (
            <section key={topic}>
              <h3>{t(`help.${topic}`)}</h3>
              <p>{t(`help.${topic}Body`)}</p>
            </section>
          ))}
        </div>
      </section>
    </div>
  )
}
