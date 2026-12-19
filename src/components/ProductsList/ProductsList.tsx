import { ChevronRight } from 'lucide-react'
import { products } from '../../data/inventory'
import { formatPrice, getStatus } from '../../lib/inventory'
import { StatusBadge } from '../Badge/Badge'
import type { ProductsProps } from '../ProductsTable/ProductsTable'
import { Thumbnail } from '../Thumbnail/Thumbnail'
import styles from './ProductsList.module.css'

/** Below 1280px only. On desktop the products table replaces it. */
export function ProductsList({ selected, onSelect }: ProductsProps) {
  return (
    <ul className={styles.list} aria-label="Products">
      {products.map((product) => {
        const status = getStatus(product.stock)
        return (
          <li key={product.sku}>
            <button
              type="button"
              className={styles.item}
              data-sku={product.sku}
              aria-haspopup="dialog"
              aria-current={product === selected || undefined}
              onClick={() => onSelect(product)}
            >
              <Thumbnail product={product} />
              <span className={styles.details}>
                <span className="text-body-medium">{product.name}</span>
                <span className={`text-caption-regular ${styles.meta}`}>
                  {product.sku} · {product.category} · {formatPrice(product.price)}
                </span>
                <span className={styles.stock}>
                  <StatusBadge status={status} />
                  {status !== 'Out of stock' && (
                    <span className={`text-caption-regular ${status === 'Low stock' ? styles.lowStock : styles.inStock}`}>
                      {product.stock} in stock
                    </span>
                  )}
                </span>
              </span>
              <ChevronRight className={styles.chevron} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}
