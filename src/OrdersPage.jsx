import { useEffect, useMemo, useState } from 'react'
import AccountShell from './AccountShell.jsx'
import { useCurrency } from './currency.js'
import { readStoredOrders } from './orderStorage.js'
import { whatsappSupportLink } from './whatsapp.js'

const statusStyles = {
  'Payment Review': 'is-pending',
  'Payment Confirmed': 'is-processing',
  Processing: 'is-processing',
  Delivered: 'is-delivered',
  Refunded: 'is-refunded',
}

const OrdersPage = () => {
  const { formatPrice } = useCurrency()
  const [orders, setOrders] = useState(readStoredOrders)
  const [statusFilter, setStatusFilter] = useState('All')

  const filteredOrders = useMemo(
    () => orders.filter((order) => statusFilter === 'All' || order.status === statusFilter),
    [orders, statusFilter],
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
    <AccountShell active="orders" eyebrow="Orders" title="Track every order.">
      <section className="dashboard-panel account-wide-card">
        <div className="dashboard-panel-head">
          <div>
            <p>Order history</p>
            <h2>{orders.length} saved order{orders.length === 1 ? '' : 's'}</h2>
          </div>
          <label className="orders-filter">
            <span>Status</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              {['All', 'Payment Review', 'Payment Confirmed', 'Processing', 'Delivered', 'Refunded'].map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </label>
        </div>

        {filteredOrders.length > 0 ? (
          <div className="orders-page-list">
            {filteredOrders.map((order) => (
              <article key={order.id}>
                <div>
                  <span className={`dashboard-status ${statusStyles[order.status] || 'is-pending'}`}>{order.status}</span>
                  <h3>{order.id}</h3>
                  <p>{order.items?.map((item) => `${item.name} x${item.quantity}`).join(', ')}</p>
                  <small>{order.paymentMethod || 'Checkout'}{order.receiptName ? `, proof: ${order.receiptName}` : ''}</small>
                </div>
                <div className="orders-progress" aria-label="Order progress">
                  {['Payment Review', 'Payment Confirmed', 'Delivered'].map((step) => (
                    <span className={order.status === step || (step === 'Payment Confirmed' && order.status === 'Processing') || order.status === 'Delivered' ? 'is-active' : ''} key={step}>
                      {step}
                    </span>
                  ))}
                </div>
                <strong>{formatPrice(order.total || 0)}</strong>
                <a href={whatsappSupportLink} target="_blank" rel="noreferrer">Support</a>
              </article>
            ))}
          </div>
        ) : (
          <div className="dashboard-empty-state">
            <span className="material-symbols-rounded">receipt_long</span>
            <h3>No orders in this view.</h3>
            <p>When you place an order, its payment review, processing, and delivery status will appear here.</p>
            <a href="/shop">Browse products</a>
          </div>
        )}
      </section>
    </AccountShell>
  )
}

export default OrdersPage
