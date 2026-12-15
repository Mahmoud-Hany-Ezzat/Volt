import logoUrl from '@/assets/logo.png'
import styles from './Logo.module.css'

/** The Volt wordmark. The source PNG has wide padding, so the frame crops to the mark. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={[styles.frame, className].filter(Boolean).join(' ')}>
      <img src={logoUrl} alt="Volt" width={500} height={500} decoding="async" />
    </span>
  )
}
