import { storeTotals } from '../../data/inventory'
import styles from './PageHeader.module.css'

export function PageHeader() {
  return (
    <header>
      <h1 className="text-heading-page">Inventory</h1>
      <p className={`text-small-regular ${styles.subtitle}`}>
        {storeTotals.products} products · <span className="mobile-only">Synced</span>
        <span className="desktop-only">Last synced</span> today at 09:41
      </p>
    </header>
  )
}
