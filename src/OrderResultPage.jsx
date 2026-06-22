import { useEffect, useState } from 'react'
import { ShopVisual } from './ShopPage.jsx'
import { useCurrency } from './currency.js'
import { useProducts } from './productData.js'
import { getPromoResult, usePromos } from './promoCodes.js'
import { readStoredOrders, saveStoredOrder } from './orderStorage.js'
import { whatsappSupportLink } from './whatsapp.js'

const getOrderItems = (requestedItems, products) => {
  const mergedItems = requestedItems.reduce((items, item) => {
    const existingItem = items.find((candidate) => candidate.slug === item.slug)
    if (existingItem) {
      existingItem.quantity += item.quantity
    } else {
      items.push({ ...item })
    }

    return items
  }, [])

  return mergedItems
    .map((item) => {
      const product = products.find((productItem) => productItem.slug === item.slug)
      return product ? { ...product, quantity: item.quantity } : null
    })
    .filter(Boolean)
}

const successSteps = [
  ['task_alt', 'Order received'],
  ['payments', 'Payment confirmed'],
  ['local_shipping', 'Delivered'],
]

const failedSteps = [
  ['error', 'Payment stopped'],
  ['restart_alt', 'Retry payment'],
  ['support_agent', 'Support available'],
]

const OrderResultPage = ({ status = 'success', orderItems: requestedItems = [], promoCode = '' }) => {
  const { formatPrice } = useCurrency()
  const [products] = useProducts()
  const [promos] = usePromos()
  const isSuccess = status === 'success'
  const orderItems = getOrderItems(requestedItems, products)
  const subtotal = orderItems.reduce((sum, product) => sum + product.price * product.quantity, 0)
  const originalTotal = orderItems.reduce((sum, product) => sum + product.oldPrice * product.quantity, 0)
  const savings = Math.max(0, originalTotal - subtotal)
  const promoResult = getPromoResult(promoCode, subtotal, promos)
  const promoDiscount = promoResult.isValid ? promoResult.discount : 0
  const total = Math.max(0, subtotal - promoDiscount)
  const params = new URLSearchParams(window.location.search)
  const paymentMethod = params.get('method') ?? ''
  const isBankTransfer = paymentMethod === 'bank-transfer'
  const orderId = params.get('orderId') || `SUB-${String(orderItems.map((item) => item.slug).join('').length + 2406).padStart(5, '0')}`
  const [savedStatus, setSavedStatus] = useState(() => readStoredOrders().find((order) => order.id === orderId)?.status ?? '')
  const itemsQuery = orderItems.map((item) => `${item.slug}:${item.quantity}`).join(',')
  const promoQuery = promoResult.isValid ? `&promo=${promoResult.code}` : ''
  const retryHref = orderItems.length > 0 ? `/checkout?items=${itemsQuery}${promoQuery}` : '/checkout'
  const visibleSteps = isSuccess ? successSteps : failedSteps
  const activeSuccessStep = savedStatus === 'Delivered' ? 2 : ['Payment Confirmed', 'Processing'].includes(savedStatus) ? 1 : 0

  useEffect(() => {
    if (!isSuccess || orderItems.length === 0 || isBankTransfer) return

    saveStoredOrder({
      id: orderId,
      status: paymentMethod === 'subly-points' ? 'Payment Confirmed' : 'Processing',
      paymentMethod,
      createdAt: new Date().toISOString(),
      items: orderItems.map((item) => ({
        slug: item.slug,
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        price: item.price,
      })),
      subtotal,
      total,
      savings: savings + promoDiscount,
      promoCode: promoResult.isValid ? promoResult.code : '',
      delivery: '30 min to 6 hours',
    })
  }, [isBankTransfer, isSuccess, orderId, orderItems, paymentMethod, promoDiscount, promoResult.code, promoResult.isValid, savings, subtotal, total])

  useEffect(() => {
    const refreshStatus = () => {
      setSavedStatus(readStoredOrders().find((order) => order.id === orderId)?.status ?? '')
    }

    refreshStatus()
    window.addEventListener('storage', refreshStatus)
    window.addEventListener('subly-orders-updated', refreshStatus)

    return () => {
      window.removeEventListener('storage', refreshStatus)
      window.removeEventListener('subly-orders-updated', refreshStatus)
    }
  }, [orderId])

  return (
    <div className={`order-result-page ${isSuccess ? 'is-success' : 'is-failed'}`}>
      <div className="shop-ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <main className="order-result-card">
        <div className="order-result-icon" aria-hidden="true">
          <span className="material-symbols-rounded">{isSuccess ? 'check_circle' : 'error'}</span>
        </div>
        <p className="order-result-eyebrow">{isSuccess ? 'Order confirmed' : 'Payment failed'}</p>
        <h1>{isSuccess ? 'You are all set.' : 'Payment could not be processed.'}</h1>
        <p className="order-result-copy">
          {isSuccess
            ? 'We have received your order. Delivery starts after payment confirmation, and support is available if anything needs checking.'
            : 'No worries. Your cart is still recoverable, and you can retry payment or contact support to complete the order.'}
        </p>

        <div className="order-result-steps" aria-label="Order status">
          {visibleSteps.map(([icon, label], index) => (
            <article className={isSuccess ? index <= activeSuccessStep ? 'is-active' : '' : index === 0 ? 'is-active' : ''} key={label}>
              <span className="material-symbols-rounded">{icon}</span>
              <strong>{label}</strong>
            </article>
          ))}
        </div>

        {isSuccess ? (
          <div className="order-result-highlight">
            <span>Order ID</span>
            <strong>{orderId}</strong>
          </div>
        ) : null}

        {orderItems.length > 0 ? (
          <div className="order-result-items">
            {orderItems.map((product) => (
              <article key={product.slug}>
                <ShopVisual
                  type={product.visual}
                  label={product.imageLabel}
                  imageUrl={product.imageUrl}
                  imageFit={product.imageFit}
                  imagePosition={product.imagePosition}
                  productName={product.name}
                />
                <div>
                  <span>{product.category}</span>
                  <h2>{product.name}</h2>
                  <p>{product.delivery}, Qty {product.quantity}</p>
                </div>
                <strong>{formatPrice(product.price * product.quantity)}</strong>
              </article>
            ))}
          </div>
        ) : null}

        <div className="order-result-lines">
          <div>
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          {promoResult.isValid ? (
            <div>
              <span>Promo {promoResult.code}</span>
              <strong>-{formatPrice(promoDiscount)}</strong>
            </div>
          ) : null}
          <div>
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
        </div>

        {isSuccess ? (
          <div className="order-result-meta">
            <div>
              <span>You saved</span>
              <strong>{formatPrice(savings + promoDiscount)}</strong>
            </div>
            <div>
              <span>Estimated delivery</span>
              <strong>30 min to 6 hours</strong>
            </div>
          </div>
        ) : (
          <div className="order-result-meta">
            <div>
              <span>Reason</span>
              <strong>Payment was not completed</strong>
            </div>
            <div>
              <span>Next step</span>
              <strong>Retry or contact support</strong>
            </div>
          </div>
        )}

        <div className="order-result-actions">
          {isSuccess ? (
            <>
              <a className="order-primary-btn" href="/shop">Continue Shopping</a>
              <a className="order-secondary-btn" href={whatsappSupportLink} target="_blank" rel="noreferrer">Message Support</a>
              <a className="order-secondary-btn" href="/dashboard">View Dashboard</a>
            </>
          ) : (
            <>
              <a className="order-primary-btn" href={retryHref}>Retry Payment</a>
              <a className="order-secondary-btn" href={whatsappSupportLink} target="_blank" rel="noreferrer">Contact Support</a>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default OrderResultPage
