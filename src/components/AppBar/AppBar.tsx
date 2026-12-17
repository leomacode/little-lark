import { Menu } from 'lucide-react'
import { IconButton } from '../IconButton/IconButton'
import { Logo } from '../Logo/Logo'
import styles from './AppBar.module.css'

export function AppBar() {
  return (
    <header className={styles.bar}>
      {/* Visual only, see docs/brief.md. */}
      <IconButton label="Menu" aria-disabled="true">
        <Menu />
      </IconButton>
      <Logo />
      <p className="text-heading-card">Little Lark</p>
    </header>
  )
}
