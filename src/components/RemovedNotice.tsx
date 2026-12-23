import { useEffect, useRef } from 'react'
import { useT } from '@/i18n/locale'
import styles from './RemovedNotice.module.css'

/** Says what was just removed and offers it back. Give it a key per product. */
export function RemovedNotice({ message, onUndo }: { message: string; onUndo: () => void }) {
  const t = useT()
  const button = useRef<HTMLButtonElement>(null)
  // Takes focus, because the button that had it went away with the product.
  useEffect(() => button.current?.focus({ preventScroll: true }), [])

  return (
    <p className={styles.removed}>
      {message}
      <button ref={button} type="button" onClick={onUndo}>
        {t('cart.undo')}
      </button>
    </p>
  )
}
