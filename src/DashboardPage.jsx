import { useEffect, useMemo, useState } from 'react'
import AccountShell from './AccountShell.jsx'
import AppLogo from './components/AppLogo.jsx'
import { useCurrency } from './currency.js'
import { getSavingsPercent, useProducts } from './productData.js'
import { readStoredOrders } from './orderStorage.js'
import { whatsappSupportLink } from './whatsapp.js'

const whatsappLink = whatsappSupportLink

const quickActions = [
  {
    label: 'Browse tools',
    description: 'Find AI, creator, developer, privacy, learning, entertainment, and verification tools.',
    icon: 'shopping_bag',
    href: '/shop',
  },
  {
    label: 'Contact support',
    description: 'Ask about delivery, payment confirmation, or product access.',
    icon: 'support_agent',
    href: whatsappLink,
    external: true,
  },
  {
    label: 'Read policies',
    description: 'Check delivery, refund, and account information before your next order.',
    icon: 'policy',
    href: '/#policies',
  },
]

const timeline = [
  ['Choose product', 'Browse the shop and pick the tool you need.'],
  ['Complete checkout', 'Confirm payment and contact details.'],
  ['Track delivery', 'Your order status and support actions appear here.'],
]

const statusStyles = {
  'Payment Review': 'is-pending',
  'Payment Confirmed': 'is-processing',
  Processing: 'is-processing',
  Delivered: 'is-delivered',
  Pending: 'is-pending',
  Refunded: 'is-refunded',
}

const MiniVisual = ({ type, imageUrl, imageFit = 'cover', imagePosition = 'center', productName = '', label = '' }) => (
  <div className={`shop-visual dashboard-product-visual shop-visual--${type}`} aria-hidden="true">
    {imageUrl ? (
      <img src={imageUrl} alt="" style={{ objectFit: imageFit, objectPosition: imagePosition }} />
    ) : (
      <AppLogo name={productName} label={label} type={type} />
    )}
  </div>
)

const DashboardPage = () => {
  const { formatPrice } = useCurrency()
  const [products] = useProducts()
  const [orders, setOrders] = useState(readStoredOrders)
  const activeProducts = products.filter((product) => product.active)
  const recommendations = activeProducts.sort((a, b) => b.popular - a.popular).slice(0, 4)
  const recentOrders = orders.slice(0, 3)
  const totalOrders = orders.length
  const totalSaved = orders.reduce((sum, order) => sum + (Number(order.savings) || 0), 0)
  const pendingDeliveries = orders.filter((order) => ['Pending', 'Payment Review', 'Payment Confirmed', 'Processing'].includes(order.status)).length
  const hasOrders = orders.length > 0

  const stats = useMemo(
    () => [
      {
        label: 'Total orders',
        value: String(totalOrders),
        icon: 'receipt_long',
        tone: 'mint',
      },
      {
        label: 'Total saved',
        value: formatPrice(totalSaved),
        icon: 'savings',
        tone: 'sun',
      },
      {
        label: 'Pending delivery',
        value: String(pendingDeliveries),
        icon: 'local_shipping',
        tone: 'rose',
      },
    ],
    [formatPrice, pendingDeliveries, totalOrders, totalSaved],
  )

  useEffect(() => {
    const refreshOrders = () => setOrders(readStoredOrders())

    window.addEventListener('storage', refreshOrders)
    window.addEventListener('subly-orders-updated', refreshOrders)

    return () => {
      window.removeEventListener('storage', refreshOrders)
      window.removeEventListener('subly-orders-updated', refreshOrders)
    }
  }, [])

  return (
    <AccountShell active="overview" eyebrow="Account dashboard" title="Welcome to Subly.">

        <section className="dashboard-hero-card">
          <div>
            <span className="dashboard-pill">
              <span className="material-symbols-rounded">{hasOrders ? 'verified' : 'auto_awesome'}</span>
              {hasOrders ? 'Customer account' : 'New account'}
            </span>
            <h2>{hasOrders ? 'Your orders are being tracked.' : 'No orders yet. Let us fix that beautifully.'}</h2>
            <p>
              {hasOrders
                ? 'This dashboard keeps your orders, delivery progress, savings, and support actions in one calm place.'
                : 'Start with one tool and this space becomes your command center for purchases, delivery progress, access details, support notes, and savings.'}
            </p>
            <div className="dashboard-hero-actions">
              <a className="dashboard-primary-btn" href="/shop">Browse tools</a>
              <a className="dashboard-secondary-btn" href={whatsappLink} target="_blank" rel="noreferrer">Ask support</a>
            </div>
          </div>
          <div className="dashboard-orbital-card" aria-hidden="true">
            <span className="material-symbols-rounded">{hasOrders ? 'receipt_long' : 'shopping_bag'}</span>
            <i />
            <i />
            <i />
          </div>
        </section>

        <section className="dashboard-stats-grid" aria-label="Account stats">
          {stats.map((stat) => (
            <article className={`dashboard-stat dashboard-stat--${stat.tone}`} key={stat.label}>
              <span className="material-symbols-rounded">{stat.icon}</span>
              <strong>{stat.value}</strong>
              <p>{stat.label}</p>
            </article>
          ))}
        </section>

        <section className="dashboard-grid">
          <article id="orders" className="dashboard-panel dashboard-empty-orders">
            <div className="dashboard-panel-head">
              <div>
                <p>Recent orders</p>
                <h2>{hasOrders ? 'Latest activity' : 'Nothing here yet'}</h2>
              </div>
              {hasOrders ? <a href="/orders">See all</a> : <span className="material-symbols-rounded">inventory_2</span>}
            </div>

            {hasOrders ? (
              <div className="dashboard-orders-list">
                {recentOrders.map((order) => (
                  <article key={order.id}>
                    <div>
                      <span className={`dashboard-status ${statusStyles[order.status] || 'is-pending'}`}>{order.status}</span>
                      <h3>{order.id}</h3>
                      <p>{order.items.map((item) => `${item.name} x${item.quantity}`).join(', ')}</p>
                    </div>
                    <div>
                      <strong>{formatPrice(order.total)}</strong>
                      <small>{order.delivery}</small>
                    </div>
                    <a href={whatsappLink} target="_blank" rel="noreferrer">Support</a>
                  </article>
                ))}
              </div>
            ) : (
              <div className="dashboard-empty-state">
                <span className="material-symbols-rounded">receipt_long</span>
                <h3>Your first order will appear here.</h3>
                <p>Once you buy a tool, you will see status, delivery time, access info, and support actions.</p>
                <a href="/shop">Start shopping</a>
              </div>
            )}
          </article>

          <article id="support" className="dashboard-panel">
            <div className="dashboard-panel-head">
              <div>
                <p>Quick actions</p>
                <h2>Next best moves</h2>
              </div>
            </div>
            <div className="dashboard-actions-list">
              {quickActions.map((action) => (
                <a
                  key={action.label}
                  href={action.href}
                  target={action.external ? '_blank' : undefined}
                  rel={action.external ? 'noreferrer' : undefined}
                >
                  <span className="material-symbols-rounded">{action.icon}</span>
                  <span>
                    <strong>{action.label}</strong>
                    <small>{action.description}</small>
                  </span>
                  <i className="material-symbols-rounded" aria-hidden="true">arrow_forward</i>
                </a>
              ))}
            </div>
          </article>

          <article className="dashboard-panel account-settings-card">
            <div className="dashboard-panel-head">
              <div>
                <p>Subly Points</p>
                <h2>Pay faster next time</h2>
              </div>
              <span className="material-symbols-rounded">account_balance_wallet</span>
            </div>
            <div className="account-security-note">
              <span className="material-symbols-rounded">stars</span>
              <p>Buy Subly Points once, then use them at checkout without repeating manual payment every time.</p>
            </div>
            <a className="dashboard-primary-btn" href="/wallet">Buy Subly Points</a>
          </article>
        </section>

        <section id="recommended" className="dashboard-panel dashboard-recommendations">
          <div className="dashboard-panel-head">
            <div>
              <p>Recommended for starters</p>
              <h2>Popular first picks</h2>
            </div>
            <a href="/shop">View all</a>
          </div>
          <div className="dashboard-products">
            {recommendations.map((product) => (
              <article key={product.slug}>
                <MiniVisual
                  type={product.visual}
                  imageUrl={product.imageUrl}
                  imageFit={product.imageFit}
                  imagePosition={product.imagePosition}
                  productName={product.name}
                  label={product.imageLabel}
                />
                <div>
                  <span>{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.badge}, Save {getSavingsPercent(product)}%</p>
                </div>
                <strong>{formatPrice(product.price)}</strong>
                <a href={`/product/${product.slug}`} aria-label={`Browse ${product.name}`}>
                  <span className="material-symbols-rounded">add</span>
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-panel dashboard-timeline">
          <div className="dashboard-panel-head">
            <div>
              <p>How this dashboard fills up</p>
              <h2>Your order journey</h2>
            </div>
          </div>
          <div>
            {timeline.map(([title, description], index) => (
              <article key={title}>
                <span>{index + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
    </AccountShell>
  )
}

export default DashboardPage
