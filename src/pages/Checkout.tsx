import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLoaderData, useNavigate, useSearchParams } from 'react-router'
import { orderable, useCart, withProducts } from '@/data/cart'
import {
  emptyDetails,
  findProblems,
  governorates,
  paymentMethods,
  readPhone,
  type CheckoutDetails,
  type RequiredField,
} from '@/data/checkout'
import { formatPrice, useLocale, useT, useTitle } from '@/i18n/locale'
import type { loadCart } from './cartQuery'
import { useLoadMissing } from './useLoadMissing'
import styles from './Checkout.module.css'

type Order = ReturnType<typeof orderable>

/**
 * A trial checkout: details, review, done. The step is in the address so the browser's back button
 * works. What the shopper types stays in memory only, so a reload starts again.
 */
export function Checkout() {
  const products = useLoaderData<typeof loadCart>()
  const cart = useCart()
  const locale = useLocale()
  const t = useT()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [details, setDetails] = useState(emptyDetails)
  const [isDone, setDone] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useLoadMissing(
    cart.map(({ slug }) => slug),
    products,
  )

  const lines = withProducts(cart, products)
  const order = orderable(lines)

  // A later step only opens once the ones before it are finished.
  const asked = params.get('step')
  const isReady = findProblems(details).length === 0
  const step = isReady && asked === 'done' && isDone ? 'done' : isReady && asked === 'review' ? 'review' : 'details'
  const title = t(step === 'done' ? 'checkout.doneTitle' : step === 'review' ? 'checkout.review' : 'checkout.title')
  useTitle(title)

  // A new step is announced and read from its heading.
  const shown = useRef(step)
  useEffect(() => {
    if (shown.current === step) return
    shown.current = step
    heading.current?.focus()
  }, [step])

  if (order.lines.length === 0) {
    return (
      <div className={styles.page}>
        <div className={styles.panel}>
          <h1>{t(lines.length > 0 ? 'checkout.allSoldOut' : 'cart.emptyTitle')}</h1>
          {lines.length === 0 && <p>{t('cart.emptyBody')}</p>}
          <Link to={`/${locale}/${lines.length > 0 ? 'cart' : ''}`} className={styles.secondary}>
            {t(lines.length > 0 ? 'checkout.backToCart' : 'cart.emptyAction')}
          </Link>
        </div>
      </div>
    )
  }

  const summary = <Summary order={order} leavesOut={lines.length > order.lines.length} />

  return (
    <div className={styles.page}>
      <h1 ref={heading} tabIndex={-1} className={styles.title}>
        {title}
      </h1>
      <p className={styles.demo}>{t(step === 'done' ? 'checkout.doneBody' : 'checkout.demo')}</p>

      {step === 'details' ? (
        <div className={styles.layout}>
          <DetailsForm details={details} onChange={setDetails} onDone={() => navigate('?step=review')} />
          {summary}
        </div>
      ) : (
        <div className={styles.layout}>
          {summary}
          <div className={styles.main}>
            <Entered details={details} />
            {step === 'review' ? (
              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={() => {
                    setDone(true)
                    void navigate('?step=done')
                  }}
                >
                  {t('checkout.confirm')}
                </button>
                <Link to="?" className={styles.secondary}>
                  {t('checkout.edit')}
                </Link>
              </div>
            ) : (
              <div className={styles.actions}>
                <Link to={`/${locale}`} className={styles.primary}>
                  {t('checkout.home')}
                </Link>
                <Link to={`/${locale}/cart`} className={styles.secondary}>
                  {t('checkout.backToCart')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function DetailsForm({
  details,
  onChange,
  onDone,
}: {
  details: CheckoutDetails
  onChange: (details: CheckoutDetails) => void
  onDone: () => void
}) {
  const t = useT()
  // Mistakes are pointed out after the first try, then clear as they are fixed.
  const [hasTried, setTried] = useState(false)
  const problems = hasTried ? findProblems(details) : []

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const [first] = findProblems(details)
    if (!first) return onDone()
    setTried(true)
    event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
  }

  /** What every text field and the list share. */
  function control(name: Exclude<keyof CheckoutDetails, 'payment'>) {
    const isWrong = problems.includes(name as RequiredField)
    return {
      id: name,
      name,
      value: details[name],
      required: name !== 'notes',
      'aria-invalid': isWrong,
      'aria-describedby': isWrong ? `${name}-error` : undefined,
      onChange: (event: { target: { value: string } }) => onChange({ ...details, [name]: event.target.value }),
    }
  }
  const error = (name: RequiredField) =>
    problems.includes(name) && (
      <p id={`${name}-error`} className={styles.error}>
        {t(`checkout.error.${name}`)}
      </p>
    )

  return (
    <form noValidate onSubmit={submit} className={styles.main}>
      <section aria-labelledby="delivery" className={styles.panel}>
        <h2 id="delivery">{t('checkout.delivery')}</h2>
        <Field name="name" label={t('checkout.name')} error={error('name')}>
          <input {...control('name')} autoComplete="name" />
        </Field>
        <Field name="phone" label={t('checkout.phone')} error={error('phone')}>
          <input
            {...control('phone')}
            type="tel"
            dir="ltr"
            autoComplete="tel"
            aria-describedby={problems.includes('phone') ? 'phone-error' : 'phone-hint'}
          />
          {!problems.includes('phone') && (
            <p id="phone-hint" className={styles.hint}>
              {t('checkout.phoneHint')}
            </p>
          )}
        </Field>
        <Field name="governorate" label={t('checkout.governorate')} error={error('governorate')}>
          <select {...control('governorate')} autoComplete="address-level1">
            <option value="">{t('checkout.choose')}</option>
            {governorates.map((id) => (
              <option key={id} value={id}>
                {t(`governorate.${id}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field name="area" label={t('checkout.area')} error={error('area')}>
          <input {...control('area')} autoComplete="address-level2" />
        </Field>
        <Field name="address" label={t('checkout.address')} error={error('address')}>
          <textarea {...control('address')} rows={2} autoComplete="street-address" />
        </Field>
        <Field name="notes" label={t('checkout.notes')}>
          <input {...control('notes')} autoComplete="off" />
        </Field>
      </section>

      <fieldset className={styles.panel} aria-describedby={problems.includes('payment') ? 'payment-error' : 'payment-note'}>
        <legend>{t('checkout.payment')}</legend>
        {paymentMethods.map((method) => (
          <label key={method} className={styles.choice}>
            <input
              type="radio"
              name="payment"
              value={method}
              required
              checked={details.payment === method}
              onChange={() => onChange({ ...details, payment: method })}
            />
            {t(`checkout.pay.${method}`)}
          </label>
        ))}
        {error('payment')}
        <p id="payment-note" className={styles.hint}>
          {t('checkout.payNote')}
        </p>
      </fieldset>

      <div className={styles.actions}>
        <button type="submit" className={styles.primary}>
          {t('checkout.toReview')}
        </button>
      </div>
    </form>
  )
}

function Field({
  name,
  label,
  error,
  children,
}: {
  name: string
  label: string
  error?: ReactNode
  children: ReactNode
}) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label}</label>
      {children}
      {error}
    </div>
  )
}

/** The details as they would go on the order. */
function Entered({ details }: { details: CheckoutDetails }) {
  const t = useT()
  return (
    <section aria-labelledby="details" className={styles.panel}>
      <h2 id="details">{t('checkout.details')}</h2>
      <dl className={styles.entered}>
        <Row label={t('checkout.name')}>{details.name}</Row>
        <Row label={t('checkout.phone')}>{readPhone(details.phone)}</Row>
        <Row label={t('checkout.governorate')}>{details.governorate && t(`governorate.${details.governorate}`)}</Row>
        <Row label={t('checkout.area')}>{details.area}</Row>
        <Row label={t('checkout.address')}>{details.address}</Row>
        {details.notes.trim() && <Row label={t('checkout.notes')}>{details.notes}</Row>}
        <Row label={t('checkout.payment')}>{details.payment && t(`checkout.pay.${details.payment}`)}</Row>
      </dl>
    </section>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <bdi>{children}</bdi>
      </dd>
    </div>
  )
}

function Summary({ order, leavesOut }: { order: Order; leavesOut: boolean }) {
  const locale = useLocale()
  const t = useT()
  return (
    <section aria-labelledby="order" className={`${styles.panel} ${styles.summary}`}>
      <h2 id="order">{t('checkout.order')}</h2>
      <ul>
        {order.lines.map(({ product, quantity }) => (
          <li key={product.slug}>
            <span>
              {product.name[locale]}
              <span className={styles.hint}>{t('checkout.quantity', { n: quantity })}</span>
            </span>
            <span className="price">{formatPrice(product.offer.priceEgp * quantity, locale)}</span>
          </li>
        ))}
      </ul>
      {leavesOut && <p className={styles.hint}>{t('checkout.soldOut')}</p>}
      <p className={styles.fee}>
        <span>{t('checkout.fee')}</span>
        <span>{t('checkout.feeUnset')}</span>
      </p>
      <h3>{t('cart.total')}</h3>
      <p className={`${styles.plate} price`}>{formatPrice(order.total, locale)}</p>
      <p className={styles.hint}>{t('cart.noDelivery')}</p>
    </section>
  )
}
