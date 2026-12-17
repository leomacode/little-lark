import { Rotate3d, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react'
import biplaneImage from '../../assets/toy-biplane-000.png'
import { bestSeller } from '../../data/inventory'
import { getStatus } from '../../lib/inventory'
import { InfoBadge, StatusBadge } from '../Badge/Badge'
import { IconButton } from '../IconButton/IconButton'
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

      <div className={styles.viewer}>
        <div className={styles.stage}>
          <svg className={styles.ring} viewBox="0 0 240 240" aria-hidden="true">
            <ellipse cx="120" cy="198" rx="117.25" ry="24.25" />
            <path d="m232 196 6 7 6-7" />
          </svg>
          <img src={biplaneImage} alt={product.name} width={1200} height={1200} />
        </div>

        {/* The controls get their behaviour with the 3D model, in step 6 of docs/plan.md. */}
        <div className={styles.zoom}>
          <IconButton label="Zoom in" aria-disabled="true">
            <ZoomIn />
          </IconButton>
          <IconButton label="Zoom out" disabled>
            <ZoomOut />
          </IconButton>
        </div>
        <div className={styles.rotate}>
          <IconButton label="Rotate left" aria-disabled="true">
            <RotateCcw />
          </IconButton>
          <IconButton label="Rotate right" aria-disabled="true">
            <RotateCw />
          </IconButton>
        </div>
        <p className={`text-caption-medium ${styles.hint}`}>
          <Rotate3d />
          Drag to rotate
        </p>
      </div>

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
