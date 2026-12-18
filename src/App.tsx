import { useState } from 'react'
import styles from './App.module.css'
import { AppBar } from './components/AppBar/AppBar'
import { BestSellerCard } from './components/BestSellerCard/BestSellerCard'
import { KpiCards } from './components/KpiCards/KpiCards'
import { PageHeader } from './components/PageHeader/PageHeader'
import { ProductsCard } from './components/ProductsCard/ProductsCard'
import { RestockPanel } from './components/RestockPanel/RestockPanel'
import { SalesChartCard } from './components/SalesChartCard/SalesChartCard'
import { Sidebar } from './components/Sidebar/Sidebar'
import type { Product } from './data/inventory'

function App() {
  // The product stays set after closing, so the panel keeps its content while it slides out.
  const [product, setProduct] = useState<Product>()
  const [panelOpen, setPanelOpen] = useState(false)

  function openPanel(product: Product) {
    setProduct(product)
    setPanelOpen(true)
  }

  return (
    <div className={styles.shell}>
      <AppBar />
      <Sidebar />
      <main className={styles.main}>
        <PageHeader />
        <KpiCards />
        <div className={styles.chartRow}>
          <SalesChartCard />
          <BestSellerCard />
        </div>
        <ProductsCard selected={panelOpen ? product : undefined} onSelect={openPanel} />
      </main>
      {product && <RestockPanel product={product} open={panelOpen} onClose={() => setPanelOpen(false)} />}
    </div>
  )
}

export default App
