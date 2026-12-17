import type { ReactNode } from 'react'
import type { StockStatus } from '../../lib/inventory'
import styles from './Badge.module.css'

const statusStyles: Record<StockStatus, { className: string; filledBars: number }> = {
  'In stock': { className: styles.success, filledBars: 3 },
  'Low stock': { className: styles.warning, filledBars: 1 },
  'Out of stock': { className: styles.danger, filledBars: 0 },
}

export function StatusBadge({ status }: { status: StockStatus }) {
  const { className, filledBars } = statusStyles[status]

  return (
    <span className={`text-caption-medium ${styles.badge} ${className}`}>
      <span className={styles.bars} aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span key={bar} className={bar > filledBars ? styles.empty : undefined} />
        ))}
      </span>
      {status}
    </span>
  )
}

export function InfoBadge({ children }: { children: ReactNode }) {
  return <span className={`text-caption-medium ${styles.badge} ${styles.info}`}>{children}</span>
}
