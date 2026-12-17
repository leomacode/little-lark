import type { Product } from '../../data/inventory'
import styles from './Thumbnail.module.css'

type ThumbnailProps = { product: Product; large?: boolean }

/** Decorative: the product name is always shown beside it. */
export function Thumbnail({ product, large = false }: ThumbnailProps) {
  return (
    <span
      aria-hidden="true"
      className={`text-small-medium ${styles.thumbnail} ${styles[product.thumbnailTone]} ${large ? styles.large : ''}`}
    >
      {product.name[0]}
    </span>
  )
}
