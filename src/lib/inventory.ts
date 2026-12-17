export type StockStatus = 'Out of stock' | 'Low stock' | 'In stock'

export function getStatus(stock: number): StockStatus {
  if (stock === 0) return 'Out of stock'
  return stock <= 10 ? 'Low stock' : 'In stock'
}

export function weeklyRate(soldLast4Weeks: number) {
  return Math.round(soldLast4Weeks / 4)
}

/** Rounded change from the previous week, e.g. "+8%" or "−3%" with a true minus sign. */
export function weekChange(units: number, previousUnits: number) {
  const percent = Math.round(((units - previousUnits) * 100) / previousUnits)
  const sign = percent > 0 ? '+' : percent < 0 ? '−' : ''
  return `${sign}${Math.abs(percent)}%`
}

/** E.g. "€34.50". */
export function formatPrice(price: number) {
  return `€${price.toFixed(2)}`
}
