import styles from './App.module.css'
import { AppBar } from './components/AppBar/AppBar'
import { PageHeader } from './components/PageHeader/PageHeader'
import { Sidebar } from './components/Sidebar/Sidebar'

function App() {
  return (
    <div className={styles.shell}>
      <AppBar />
      <Sidebar />
      <main className={styles.main}>
        <PageHeader />
      </main>
    </div>
  )
}

export default App
