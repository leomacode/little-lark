import { ChevronDown, Truck, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { suppliers, type Product } from '../../data/inventory'
import { weeklyRate } from '../../lib/inventory'
import { Button } from '../Button/Button'
import { IconButton } from '../IconButton/IconButton'
import { Thumbnail } from '../Thumbnail/Thumbnail'
import styles from './RestockPanel.module.css'

type RestockPanelProps = { product: Product; open: boolean; onClose: () => void }

// Returns the error for an invalid quantity, or null. Digits only, with at least one that is not 0: a whole number of 1 or more.
// The 999999 maximum is a technical input limit, not a business rule: the brief sets no maximum.
function quantityError(quantity: string) {
  if (!/^0*[1-9]\d*$/.test(quantity)) return 'Enter a whole number of 1 or more.'
  if (/^0*[1-9]\d{6,}$/.test(quantity)) return 'Enter a number up to 999999.'
  return null
}

export function RestockPanel({ product, open, onClose }: RestockPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const quantityRef = useRef<HTMLInputElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [quantity, setQuantity] = useState('')
  const [supplier, setSupplier] = useState(suppliers[0].name)
  const [submitted, setSubmitted] = useState(false)
  const [wasOpen, setWasOpen] = useState(false)
  // After the first submit the error always follows the current value.
  const error = submitted ? quantityError(quantity) : null

  // The form resets on every open, also for the same product. This happens while rendering, so the input has its new
  // value before it takes the focus, and the old values stay visible while the panel slides out. A different product can only
  // be chosen while the panel is closed, so this also covers a change of product.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setQuantity(String(product.suggestedQuantity))
      setSupplier(suppliers[0].name)
      setSubmitted(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    // No real order: a valid reorder only closes the panel.
    if (quantityError(quantity) === null) {
      onClose()
      return
    }
    quantityRef.current?.focus()
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return

    const root = document.documentElement
    const body = document.body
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

    const touch = matchMedia('(hover: none) and (pointer: coarse)').matches
    // iOS still scrolls the page by touch despite overflow: hidden (global.css), most of all with the keyboard open, so on
    // touch screens the body is pinned at its scroll position. Not on desktop: the sticky sidebar would jump behind the scrim.
    const scrollY = window.scrollY
    if (touch) Object.assign(body.style, { position: 'fixed', top: `-${scrollY}px`, left: '0', right: '0' })

    keepScrollbarSpace()
    window.addEventListener('resize', handleResize)
    dialog.showModal()
    // showModal() focuses the close button, the first focusable element. The quantity is the first thing to fill in.
    // On touch screens that would open the on-screen keyboard, which covers the panel and makes iOS shift the layout, so
    // there the heading takes the focus and the keyboard opens only when the field is tapped.
    ;(touch ? headingRef.current : quantityRef.current)?.focus()

    return () => {
      window.removeEventListener('resize', handleResize)
      // Unpin before close() returns the focus, so the row is back where it was.
      if (touch) {
        Object.assign(body.style, { position: '', top: '', left: '', right: '' })
        window.scrollTo({ top: scrollY, behavior: 'instant' })
      }
      // Also returns the focus to the row that opened the panel.
      dialog.close()
      root.style.scrollbarGutter = ''
      // That row is hidden if the layout changed at 1280px. Then the row in the other layout takes the focus.
      if (!document.activeElement?.matches('[data-sku]')) rows.forEach((row) => row.focus())
      // The restored scroll position can leave the row off screen, e.g. after rotating the phone while the body was pinned.
      // Scroll only then, so the page doesn't move when the row is already visible.
      const row = [...rows].find((candidate) => candidate.checkVisibility())
      const rect = row?.getBoundingClientRect()
      if (row && rect && (rect.top < 0 || rect.bottom > window.innerHeight)) row.scrollIntoView({ block: 'nearest' })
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
          <h2 ref={headingRef} id="restock-title" className="text-heading-panel" tabIndex={-1}>
            {product.name}
          </h2>
          <p className={`text-small-regular ${styles.description}`}>Order more stock from the supplier.</p>
        </hgroup>
        <IconButton label="Close" onClick={onClose}>
          <X className={styles.closeIcon} />
        </IconButton>
      </div>

      {/* display: contents, so the body and footer stay in the panel's layout. */}
      <form className={styles.form} noValidate onSubmit={handleSubmit}>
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

          <div className={styles.field}>
            <label htmlFor="restock-quantity" className="text-small-medium">
              Quantity to order
            </label>
            <div className={styles.control}>
              {/* type="text": type="number" accepts e, decimals and changes on scroll. */}
              <input
                ref={quantityRef}
                id="restock-quantity"
                name="quantity"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                className={`text-body-regular ${styles.input}`}
                value={quantity}
                aria-invalid={error !== null}
                aria-describedby="restock-quantity-help"
                onChange={(event) => setQuantity(event.target.value)}
              />
              {/* The helper text below says "units" for screen readers. */}
              <span className={`text-body-regular ${styles.suffix}`} aria-hidden="true">
                units
              </span>
            </div>
            {/* Live, so the error is also announced when Enter submits and the focus is already in the input. */}
            <p
              id="restock-quantity-help"
              className={`text-small-regular ${styles.help}`}
              data-error={error !== null || undefined}
              aria-live="polite"
            >
              {error ?? `Suggested: ${product.suggestedQuantity} units.`}
            </p>
          </div>

          <div className={styles.field}>
            <label htmlFor="restock-supplier" className="text-small-medium">
              Supplier
            </label>
            {/* The icons sit on top of the select, so it looks the same with and without the customisable select. */}
            <div className={styles.control}>
              <select
                id="restock-supplier"
                name="supplier"
                className={`text-body-medium ${styles.select}`}
                value={supplier}
                onChange={(event) => setSupplier(event.target.value)}
              >
                {suppliers.map(({ name, deliveryTime }) => (
                  <option key={name} value={name}>
                    {deliveryTime ? `${name} · delivers in ${deliveryTime}` : name}
                  </option>
                ))}
              </select>
              <Truck className={styles.truck} />
              <ChevronDown className={styles.chevron} />
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Place reorder
          </Button>
        </div>
      </form>
    </dialog>
  )
}
