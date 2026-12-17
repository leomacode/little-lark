import styles from './ProductsCard.module.css'

const filters = ['All', 'Low stock', 'Out of stock']

export function ProductsCard() {
  return (
    <article className="card">
      <header className={styles.header}>
        <hgroup>
          <h2 className="text-heading-card">Products</h2>
          <p className={`text-small-regular ${styles.subtitle}`}>
            Needs attention first · <span className="mobile-only">tap to restock</span>
            <span className="desktop-only">select a product to restock it</span>
          </p>
        </hgroup>

        {/* Visual only. The filters are disabled for assistive technology but stay focusable and keep their interaction states. */}
        <div className={styles.filters} role="group" aria-label="Filter products">
          {filters.map((filter) => {
            const selected = filter === 'All'
            return (
              <button
                key={filter}
                type="button"
                className={`text-small-medium ${styles.filter}`}
                aria-pressed={selected}
                aria-disabled="true"
              >
                {filter}
              </button>
            )
          })}
        </div>
      </header>

      {/* Empty slot for the desktop table and the mobile list, steps 9 and 10 of docs/plan.md. */}
      <div className={styles.slot} />
    </article>
  )
}
