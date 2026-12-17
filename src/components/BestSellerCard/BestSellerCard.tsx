import { bestSeller } from '../../data/inventory'
import { getStatus } from '../../lib/inventory'
import { InfoBadge, StatusBadge } from '../Badge/Badge'
import { ModelViewer } from '../ModelViewer/ModelViewer'
import styles from './BestSellerCard.module.css'

export function BestSellerCard() {
  const { product, soldThisWeek } = bestSeller

  return (
    <article className={`card ${styles.card}`}>
      <header className={styles.header}>
        <hgroup>
          <h2 className="text-heading-card">Best seller</h2>
          <p className={`text-small-regular ${styles.subtitle}`}>This week · by units sold</p>
        </hgroup>
        <InfoBadge>360° view</InfoBadge>
      </header>

      <ModelViewer name={product.name} />

      <footer className={styles.footer}>
        <div>
          <p className="text-body-medium">{product.name}</p>
          <p className={`text-small-regular ${styles.details}`}>
            {product.sku} · {soldThisWeek} sold this week
          </p>
        </div>
        <StatusBadge status={getStatus(product.stock)} />
      </footer>
    </article>
  )
}
