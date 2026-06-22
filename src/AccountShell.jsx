import { useEffect, useState } from 'react'
import SublyLogo from './components/SublyLogo.jsx'
import CurrencySelector from './CurrencySelector.jsx'
import { signOutDemoUser } from './authState.js'
import { useCurrency } from './currency.js'
import { whatsappSupportLink } from './whatsapp.js'

const navItems = [
  ['dashboard', 'overview', 'Overview', '/dashboard'],
  ['receipt_long', 'orders', 'Orders', '/orders'],
  ['account_balance_wallet', 'wallet', 'Wallet', '/wallet'],
  ['group_add', 'referrals', 'Referrals', '/referrals'],
  ['person', 'profile', 'Profile', '/profile'],
  ['settings', 'settings', 'Settings', '/settings'],
]

const AccountShell = ({ active = 'dashboard', eyebrow = 'Account', title = 'Subly account', children }) => {
  const { currency, setCurrency } = useCurrency()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const activeItem = navItems.find(([, key]) => key === active) ?? navItems[0]

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  return (
    <div className={`dashboard-page ${isSidebarCollapsed ? 'is-sidebar-collapsed' : ''}`}>
      <div className="dashboard-ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar-head">
          <a className="dashboard-logo" href="/" aria-label="Subly home">
            <SublyLogo compact />
          </a>
          <button
            type="button"
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isSidebarCollapsed}
            onClick={() => setIsSidebarCollapsed((current) => !current)}
          >
            <span className="material-symbols-rounded">{isSidebarCollapsed ? 'keyboard_double_arrow_right' : 'keyboard_double_arrow_left'}</span>
          </button>
        </div>
        <nav aria-label="Account navigation">
          {navItems.map(([icon, key, label, href]) => (
            <a className={active === key ? 'is-active' : ''} href={href} key={label}>
              <span className="material-symbols-rounded">{icon}</span>
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <a className="dashboard-support" href={whatsappSupportLink} target="_blank" rel="noreferrer">
          <span className="material-symbols-rounded">headset_mic</span>
          <strong>Need help?</strong>
          <small>Support responds fastest on WhatsApp.</small>
        </a>
      </aside>

      <header className="dashboard-mobile-nav">
        <a className="dashboard-mobile-brand" href="/" aria-label="Subly home">
          <SublyLogo compact />
        </a>
        <div>
          <span>{eyebrow}</span>
          <strong>{activeItem[2]}</strong>
        </div>
        <button
          type="button"
          aria-label="Open account menu"
          aria-expanded={isMobileMenuOpen}
          aria-controls="dashboard-mobile-menu"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <span />
          <span />
        </button>
      </header>

      <div className={`dashboard-mobile-menu-layer ${isMobileMenuOpen ? 'is-open' : ''}`} aria-hidden={!isMobileMenuOpen}>
        <button className="dashboard-mobile-menu-backdrop" type="button" aria-label="Close account menu" onClick={() => setIsMobileMenuOpen(false)} />
        <aside id="dashboard-mobile-menu" className="dashboard-mobile-sheet" aria-label="Account mobile navigation">
          <div className="dashboard-mobile-sheet-grabber" aria-hidden="true" />
          <div className="dashboard-mobile-sheet-head">
            <div>
              <p>Subly account</p>
              <h2>{title}</h2>
            </div>
            <button type="button" aria-label="Close account menu" onClick={() => setIsMobileMenuOpen(false)}>
              <span className="material-symbols-rounded">close</span>
            </button>
          </div>

          <nav className="dashboard-mobile-menu-grid" aria-label="Mobile account navigation">
            {navItems.map(([icon, key, label, href]) => (
              <a className={active === key ? 'is-active' : ''} href={href} key={label} onClick={() => setIsMobileMenuOpen(false)}>
                <span className="material-symbols-rounded">{icon}</span>
                {label}
              </a>
            ))}
          </nav>

          <div className="dashboard-mobile-sheet-foot">
            <div>
              <span>Currency</span>
              <CurrencySelector currency={currency} onCurrencyChange={setCurrency} />
            </div>
            <a href="/shop" onClick={() => setIsMobileMenuOpen(false)}>
              <span className="material-symbols-rounded">storefront</span>
              Shop
            </a>
            <a
              href="/login"
              onClick={() => {
                signOutDemoUser()
                setIsMobileMenuOpen(false)
              }}
            >
              <span className="material-symbols-rounded">logout</span>
              Logout
            </a>
          </div>
        </aside>
      </div>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p>{eyebrow}</p>
            <h1>{title}</h1>
          </div>
          <div className="dashboard-top-actions">
            <CurrencySelector currency={currency} onCurrencyChange={setCurrency} />
            <a href="/shop">
              <span className="material-symbols-rounded">storefront</span>
              Browse Shop
            </a>
            <a
              href="/login"
              onClick={() => {
                signOutDemoUser()
              }}
            >
              <span className="material-symbols-rounded">logout</span>
              Logout
            </a>
          </div>
        </header>

        {children}
      </main>
    </div>
  )
}

export default AccountShell
