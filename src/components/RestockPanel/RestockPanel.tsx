import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Product } from '../../data/inventory'
import { weeklyRate } from '../../lib/inventory'
import { Button } from '../Button/Button'
import { IconButton } from '../IconButton/IconButton'
import { Thumbnail } from '../Thumbnail/Thumbnail'
import styles from './RestockPanel.module.css'

type RestockPanelProps = { product: Product; open: boolean; onClose: () => void }

export function RestockPanel({ product, open, onClose }: RestockPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return

    const root = document.documentElement
    // The table and the list each have a button for this product. Only the visible one can be focused or scrolled to.
    const rows = document.querySelectorAll<HTMLElement>(`[data-sku="${product.sku}"]`)

    // The scrollbar disappears while the page is locked (global.css). Its space is kept if the page can scroll, so nothing shifts.
    function keepScrollbarSpace() {
      root.style.scrollbarGutter = root.scrollHeight > root.clientHeight ? 'stable' : ''
    }

    function handleResize() {
      keepScrollbarSpace()
      // The focus returns to this row on close, so it has to stay in view.
      rows.forEach((row) => row.scrollIntoView({ block: 'nearest' }))
    }

    keepScrollbarSpace()
    window.addEventListener('resize', handleResize)
    // Focuses the first focusable element, the close button. Step 12 moves the focus to the quantity input here.
    dialog.showModal()

    return () => {
      window.removeEventListener('resize', handleResize)
      // Also returns the focus to the row that opened the panel.
      dialog.close()
      root.style.scrollbarGutter = ''
      // That row is hidden if the layout changed at 1280px. Then the row in the other layout takes the focus.
      if (!document.activeElement?.matches('[data-sku]')) rows.forEach((row) => row.focus())
    }
  }, [open, product])

  return (
    // closedby="any" adds closing by a click on the backdrop. Esc and the backdrop reach the app through onCancel, or only
    // through onClose if the browser skips the cancel event.
    <dialog
      ref={dialogRef}
      className={styles.panel}
      closedby="any"
      aria-labelledby="restock-title"
      onCancel={onClose}
      onClose={(event) => {
        // The close event arrives late: the panel may already be open again.
        if (!event.currentTarget.open) onClose()
      }}
    >
      <div className={styles.header}>
        <Thumbnail product={product} large />
        <hgroup className={styles.heading}>
          <p className={`text-caption-regular ${styles.meta}`}>
            SKU {product.sku} · {product.category} · {product.age}
          </p>
          <h2 id="restock-title" className="text-heading-panel">
            {product.name}
          </h2>
          <p className={`text-small-regular ${styles.description}`}>Order more stock from the supplier.</p>
        </hgroup>
        <IconButton label="Close" onClick={onClose}>
          <X className={styles.closeIcon} />
        </IconButton>
      </div>

      <div className={styles.body}>
        <dl className={styles.stats}>
          <div className={styles.stat}>
            <dt className="text-small-medium">In stock</dt>
            <dd className="text-metric-large">{product.stock}</dd>
          </div>
          <div className={styles.stat}>
            <dt className="text-small-medium">Sold, last 4 weeks</dt>
            <dd className="text-metric-large">{product.soldLast4Weeks}</dd>
            <dd className={`text-caption-regular ${styles.meta}`}>About {weeklyRate(product.soldLast4Weeks)} a week</dd>
          </div>
        </dl>
        {/* Step 12 of docs/plan.md adds the quantity and supplier here. */}
      </div>

      <div className={styles.footer}>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="primary" onClick={onClose}>
          Place reorder
        </Button>
      </div>
    </dialog>
  )
}
