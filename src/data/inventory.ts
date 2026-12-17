export type Product = {
  name: string
  sku: string
  category: string
  price: string
  age: string
  stock: number
  soldLast4Weeks: number
  suggestedQuantity: number
  thumbnailTone: 'teal' | 'blue' | 'green'
}

const biplane: Product = {
  name: 'Sky Hopper biplane',
  sku: 'TOY-2087',
  category: 'Toys',
  price: '€24.95',
  age: '3+ years',
  stock: 54,
  soldLast4Weeks: 72,
  suggestedQuantity: 20,
  thumbnailTone: 'green',
}

// In display order: needs attention first.
export const products: Product[] = [
  {
    name: 'Bedtime stories box set',
    sku: 'BOK-2210',
    category: 'Books',
    price: '€34.50',
    age: '3–6 years',
    stock: 0,
    soldLast4Weeks: 30,
    suggestedQuantity: 32,
    thumbnailTone: 'teal',
  },
  {
    name: 'Rainbow stacking rings',
    sku: 'TOY-1042',
    category: 'Toys',
    price: '€18.95',
    age: '6–18 months',
    stock: 4,
    soldLast4Weeks: 38,
    suggestedQuantity: 36,
    thumbnailTone: 'blue',
  },
  biplane,
]

export const bestSeller = { product: biplane, soldThisWeek: 18 }

// Totals for the whole store. Fixed values, not calculated from the three products or weeklySales.
export const storeTotals = {
  products: 128,
  categories: 4,
  lowStock: 7,
  outOfStock: 3,
  soldThisWeek: 412,
  soldChange: '+8%',
}

export const weeklySales = [
  { week: 43, dates: '19–25 Oct', units: 274 },
  { week: 44, dates: '26 Oct–1 Nov', units: 322 },
  { week: 45, dates: '2–8 Nov', units: 348 },
  { week: 46, dates: '9–15 Nov', units: 336 },
  { week: 47, dates: '16–22 Nov', units: 381 },
  { week: 48, dates: '23–29 Nov', units: 412 },
]

export type Supplier = { name: string; deliveryTime?: string }

// The first supplier is the default.
export const suppliers: Supplier[] = [
  { name: 'Tiny Steps Toys BV', deliveryTime: '5–7 days' },
  { name: 'Happy Hands Trading' },
  { name: 'Nordic Play Supply' },
]
