import { ArrowUpDown, ChevronRight, TriangleAlert } from 'lucide-react'
import { products, type Product } from '../../data/inventory'
import { formatPrice, getStatus, type StockStatus } from '../../lib/inventory'
import { StatusBadge } from '../Badge/Badge'
import { Thumbnail } from '../Thumbnail/Thumbnail'
import styles from './ProductsTable.module.css'

const stockStyles: Record<StockStatus, string> = {
  'Out of stock': styles.outOfStock,
  'Low stock': styles.lowStock,
  'In stock': styles.inStock,
}

export type ProductsProps = { selected?: Product; onSelect: (product: Product) => void }

/** Desktop only. Below 1280px the mobile list replaces it. */
export function ProductsTable({ selected, onSelect }: ProductsProps) {
  return (
    <table className={styles.table} aria-label="Products">
      <thead className="text-caption-medium">
        <tr>
          <th scope="col">Product</th>
          <th scope="col" className={styles.category}>
            Category
          </th>
          <th scope="col" className={styles.age}>
            Age
          </th>
          <th scope="col" className={styles.stock}>
            {/* The icon is visual only: sorting does not work. */}
            <span className={styles.sorted}>
              Stock <ArrowUpDown />
            </span>
          </th>
          <th scope="col" className={styles.price}>
            Price
          </th>
          <th scope="col" className={styles.status}>
            Status
          </th>
          <td className={styles.open} />
        </tr>
      </thead>
      <tbody>
        {products.map((product) => {
          const status = getStatus(product.stock)
          return (
            <tr key={product.sku} className={styles.row} aria-current={product === selected || undefined}>
              <th scope="row">
                <div className={styles.product}>
                  <Thumbnail product={product} />
                  <div>
                    <button
                      type="button"
                      className={`text-body-medium ${styles.button}`}
                      data-sku={product.sku}
                      aria-haspopup="dialog"
                      onClick={() => onSelect(product)}
                    >
                      {product.name}
                    </button>
                    <p className={`text-caption-regular ${styles.sku}`}>SKU {product.sku}</p>
                  </div>
                </div>
              </th>
              <td>{product.category}</td>
              <td>{product.age}</td>
              <td className={styles.stock}>
                <span className={`text-body-medium ${styles.count} ${stockStyles[status]}`}>
                  {status === 'Low stock' && <TriangleAlert />}
                  {product.stock}
                </span>
              </td>
              <td className={styles.price}>{formatPrice(product.price)}</td>
              <td>
                <StatusBadge status={status} />
              </td>
              <td>
                <ChevronRight className={styles.chevron} />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
