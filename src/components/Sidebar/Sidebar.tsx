import { Ellipsis, LayoutDashboard, Package, Settings, ShoppingBag } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'
import { storeTotals } from '../../data/inventory'
import { Logo } from '../Logo/Logo'
import styles from './Sidebar.module.css'

type NavItemProps = { current?: boolean; children: ReactNode }

// Only Inventory exists. The other items are disabled links: focusable and with hover states, but without a destination.
function NavItem({ current, children }: NavItemProps) {
  return (
    <li>
      <a
        className={`text-body-medium ${styles.item}`}
        {...(current
          ? // The current page: the link stays, without jumping to the top or adding # to the URL.
            { href: '#', 'aria-current': 'page', onClick: (event: MouseEvent) => event.preventDefault() }
          : { role: 'link', tabIndex: 0, 'aria-disabled': true })}
      >
        {children}
      </a>
    </li>
  )
}

export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <Logo />
        <div>
          <p className="text-heading-card">Little Lark</p>
          <p className={`text-caption-regular ${styles.secondary}`}>Kids store · Utrecht</p>
        </div>
      </div>

      <nav className={styles.nav} aria-label="Main">
        <p id="nav-store" className={`text-overline ${styles.label}`}>
          Store
        </p>
        <ul className={styles.list} aria-labelledby="nav-store">
          <NavItem>
            <LayoutDashboard className={styles.overviewIcon} />
            Overview
          </NavItem>
          <NavItem current>
            <Package />
            Inventory
            <span className={`text-caption-medium ${styles.count}`}>
              {storeTotals.lowStock}
              <span className="visually-hidden"> low stock</span>
            </span>
          </NavItem>
          <NavItem>
            <ShoppingBag />
            Orders
          </NavItem>
        </ul>
        <ul className={styles.bottom}>
          <NavItem>
            <Settings />
            Settings
          </NavItem>
        </ul>
      </nav>

      <div className={styles.user}>
        <span className={`text-caption-medium ${styles.avatar}`} aria-hidden="true">
          RK
        </span>
        <div>
          <p className="text-body-medium">Rosa Kramer</p>
          <p className={`text-caption-regular ${styles.secondary}`}>Store manager</p>
        </div>
        <Ellipsis className={styles.more} />
      </div>
    </aside>
  )
}
