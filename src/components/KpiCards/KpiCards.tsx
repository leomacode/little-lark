import { Package, ShoppingBag, TriangleAlert } from 'lucide-react'
import { storeTotals } from '../../data/inventory'
import styles from './KpiCards.module.css'

const cards = [
  {
    label: 'Products',
    value: storeTotals.products,
    note: `Across ${storeTotals.categories} categories`,
    icon: <Package />,
    tone: styles.neutral,
  },
  {
    label: 'Low stock',
    value: storeTotals.lowStock,
    note: 'At or below reorder point',
    icon: <TriangleAlert />,
    tone: styles.warning,
  },
  {
    label: 'Out of stock',
    value: storeTotals.outOfStock,
    note: 'Not available to sell',
    icon: <TriangleAlert />,
    tone: styles.danger,
  },
  {
    label: (
      <>
        <span className="mobile-only">Sold</span>
        <span className="desktop-only">Units sold</span> this week
      </>
    ),
    value: storeTotals.soldThisWeek,
    note: `${storeTotals.soldChange} vs last week`,
    icon: <ShoppingBag />,
    tone: styles.accent,
  },
]

export function KpiCards() {
  return (
    <dl className={styles.grid}>
      {cards.map(({ label, value, note, icon, tone }) => (
        <div key={note} className={`card ${styles.card}`}>
          <dt className={`text-small-medium ${styles.label}`}>
            <span className={`${styles.icon} ${tone}`}>{icon}</span>
            <span>{label}</span>
          </dt>
          <dd className="text-metric-large">{value}</dd>
          <dd className={`text-small-regular ${styles.note}`}>{note}</dd>
        </div>
      ))}
    </dl>
  )
}
