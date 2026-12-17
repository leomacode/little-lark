import styles from './App.module.css'
import { AppBar } from './components/AppBar/AppBar'
import { BestSellerCard } from './components/BestSellerCard/BestSellerCard'
import { KpiCards } from './components/KpiCards/KpiCards'
import { PageHeader } from './components/PageHeader/PageHeader'
import { ProductsCard } from './components/ProductsCard/ProductsCard'
import { Sidebar } from './components/Sidebar/Sidebar'

function App() {
  return (
    <div className={styles.shell}>
      <AppBar />
      <Sidebar />
      <main className={styles.main}>
        <PageHeader />
        <KpiCards />
        <div className={styles.chartRow}>
          {/* Empty slot for the chart card, step 13 of docs/plan.md. */}
          <div className={`card ${styles.chartSlot}`} />
          <BestSellerCard />
        </div>
        {/* Step 11 of docs/plan.md opens the restock panel here. */}
        <ProductsCard onSelect={() => {}} />
      </main>
    </div>
  )
}

export default App
