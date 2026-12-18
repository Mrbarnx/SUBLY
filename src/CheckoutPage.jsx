import { useMemo, useState } from 'react'
import { ShopVisual } from './ShopPage.jsx'
import CurrencySelector from './CurrencySelector.jsx'
import { useCurrency } from './currency.js'
import { useProducts } from './productData.js'
import { getPromoResult, usePromos } from './promoCodes.js'
import { saveStoredOrder } from './orderStorage.js'
import { isAuthenticated } from './authState.js'
import { buildWhatsappLink } from './whatsapp.js'
import { getActionErrorMessage, notifyError, notifySuccess } from './notifications.js'

const CART_STORAGE_KEY = 'sublyCartItems'

const checkoutSteps = [
  ['shopping_cart', 'Cart'],
  ['payments', 'Payment'],
  ['local_shipping', 'Delivery'],
]

const readCartItems = () => {
  try {
    const storedItems = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? '[]')
    return storedItems
      .map((item) => {
        if (typeof item === 'string') {
          return { slug: item, quantity: 1 }
        }

        return {
          slug: item?.slug,
          quantity: Math.max(1, Number(item?.quantity) || 1),
        }
      })
      .filter((item) => item.slug)
  } catch {
    return []
  }
}

const paymentMethods = [
  {
    value: 'whatsapp-order',
    label: 'WhatsApp Order',
    icon: 'chat',
    description: 'Send your full order to Subly on WhatsApp with the tools, quantity, currency, total, and delivery email already prepared.',
  },
  {
    value: 'telegram-order',
    label: 'Telegram Order',
    icon: 'send',
    description: 'Prepare the same order details for Telegram. Use this when you prefer a chat confirmation before Subly starts delivery.',
  },
  {
    value: 'bank-transfer',
    label: 'Bank Transfer',
    icon: 'account_balance',
    description: 'Reserve your order, transfer to the Subly account, upload your receipt, then Subly reviews payment before delivery starts.',
  },
  {
    value: 'usdt',
    label: 'USDT',
    icon: 'currency_bitcoin',
    description: 'Pay with USDT, use your order reference, upload proof, and Subly reviews the transaction before delivery starts.',
  },
  {
    value: 'subly-points',
    label: 'Subly Points',
    icon: 'stars',
    description: 'Use saved Subly balance for faster checkout. You need to log in first so your points can be checked.',
  },
]

const bankDetails = {
  bankName: 'Add your bank name',
  accountName: 'Subly Digital Services',
  accountNumber: '0000000000',
}

const usdtDetails = {
  network: 'USDT TRC20',
  walletAddress: 'Add your USDT wallet address',
}

const CheckoutPage = ({ checkoutItems: requestedItems = [], promoCode = '' }) => {
  const { currency, setCurrency, formatPrice, rates } = useCurrency()
  const [products] = useProducts()
  const [promos] = usePromos()
  const [email, setEmail] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('whatsapp-order')
  const [accepted, setAccepted] = useState(false)
  const [receiptName, setReceiptName] = useState('')
  const [orderId] = useState(() => `SUB-${String(Date.now()).slice(-5)}`)

  const checkoutItems = useMemo(() => {
    const cartItems = requestedItems.length > 0 ? requestedItems : readCartItems()
    const mergedItems = cartItems.reduce((items, item) => {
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
  }, [products, requestedItems])

  const itemCount = checkoutItems.reduce((sum, product) => sum + product.quantity, 0)
  const subtotal = checkoutItems.reduce((sum, product) => sum + product.price * product.quantity, 0)
  const originalTotal = checkoutItems.reduce((sum, product) => sum + product.oldPrice * product.quantity, 0)
  const savings = Math.max(0, originalTotal - subtotal)
  const serviceFee = 0
  const promoResult = getPromoResult(promoCode, subtotal, promos)
  const promoDiscount = promoResult.isValid ? promoResult.discount : 0
  const total = Math.max(0, subtotal + serviceFee - promoDiscount)
  const usdtAmount = Number((total / (rates.NGN || 1500)).toFixed(2))
  const selectedPayment = paymentMethods.find((method) => method.value === paymentMethod) ?? paymentMethods[0]
  const isSignedIn = isAuthenticated()
  const itemsQuery = checkoutItems.map((item) => `${item.slug}:${item.quantity}`).join(',')
  const promoQuery = promoResult.isValid ? `&promo=${promoResult.code}` : ''
  const successHref = checkoutItems.length > 0
    ? `/order/success?items=${itemsQuery}${promoQuery}&orderId=${orderId}&method=${paymentMethod}`
    : '/shop'
  const whatsappOrderMessage =
    [
      'Hello Subly, I want to place an order.',
      '',
      ...checkoutItems.map((item) => `${item.name} x${item.quantity}: ${formatPrice(item.price * item.quantity)}`),
      '',
      promoResult.isValid ? `Promo: ${promoResult.code} saves ${formatPrice(promoDiscount)}` : '',
      `Total: ${formatPrice(total)}`,
      `Currency: ${currency}`,
      `Payment method: ${selectedPayment.label}`,
      email ? `Delivery email: ${email}` : 'Delivery email: Not provided yet',
    ].join('\n')
  const telegramOrderMessage = encodeURIComponent(whatsappOrderMessage)
  const telegramHref = `https://t.me/share/url?url=&text=${telegramOrderMessage}`
  const completeHref = paymentMethod === 'whatsapp-order'
    ? buildWhatsappLink(whatsappOrderMessage)
    : paymentMethod === 'telegram-order'
      ? telegramHref
      : paymentMethod === 'subly-points'
        ? isSignedIn ? successHref : '/login?redirect=%2Fcheckout'
    : successHref

  const saveManualOrder = (status) => {
    try {
      saveStoredOrder({
        id: orderId,
        termsVersion: '2026-04-05',
        status,
        paymentMethod: selectedPayment.label,
        receiptName,
        createdAt: new Date().toISOString(),
        items: checkoutItems.map((item) => ({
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
        delivery: '30 min to 6 hours after payment confirmation',
        contactEmail: email,
      })
      notifySuccess('Order submitted', `${orderId} is now waiting for payment review.`)
    } catch (error) {
      notifyError('Order submission failed', getActionErrorMessage(error, 'Your order could not be saved.'))
    }
  }

  const handleComplete = (event) => {
    if (!accepted || checkoutItems.length === 0) {
      event.preventDefault()
      document.getElementById('acceptTerms')?.reportValidity()
      return
    }

    if (paymentMethod === 'bank-transfer' || paymentMethod === 'usdt') {
      saveManualOrder('Payment Review')
    }

    if (paymentMethod === 'subly-points' && isSignedIn) {
      saveManualOrder('Payment Confirmed')
    }
  }

  return (
    <div className="checkout-page">
      <div className="shop-ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <header className="checkout-nav">
        <a href="/cart">
          <span className="material-symbols-rounded">arrow_back</span>
          Back to cart
        </a>
        <div className="checkout-nav-actions">
          <CurrencySelector currency={currency} onCurrencyChange={setCurrency} />
          <a href="/shop">Shop</a>
        </div>
      </header>

      <main className="checkout-main">
        <section className="checkout-header">
          <p>Secure checkout</p>
          <h1>Complete purchase</h1>
          <span>{itemCount} item{itemCount === 1 ? '' : 's'}</span>
        </section>

        <section className="checkout-progress" aria-label="Checkout progress">
          {checkoutSteps.map(([icon, label], index) => (
            <article className={index <= 1 ? 'is-active' : ''} key={label}>
              <span className="material-symbols-rounded">{icon}</span>
              <strong>{label}</strong>
            </article>
          ))}
        </section>

        <section className="checkout-layout">
          <form className="checkout-form" onSubmit={(event) => event.preventDefault()}>
            <div className="checkout-panel">
              <div className="checkout-panel-head">
                <span className="material-symbols-rounded">alternate_email</span>
                <div>
                  <p>Contact</p>
                  <h2>Delivery email</h2>
                </div>
              </div>
              <div className="checkout-auth-nudge">
                <span className="material-symbols-rounded">person</span>
                <p>Already have an account? <a href="/login">Log in for faster checkout</a>. New here? Continue as guest.</p>
              </div>
              <label>
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="john@example.com"
                  autoComplete="email"
                />
              </label>
            </div>

            <div className="checkout-panel">
              <div className="checkout-panel-head">
                <span className="material-symbols-rounded">payments</span>
                <div>
                  <p>Payment</p>
                  <h2>Choose method</h2>
                </div>
              </div>
              <div className="checkout-payment-grid">
                {paymentMethods.map(({ value, label, icon }) => (
                  <button
                    className={paymentMethod === value ? 'is-selected' : ''}
                    key={value}
                    type="button"
                    onClick={() => setPaymentMethod(value)}
                  >
                    <span className="material-symbols-rounded">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
              <div className="checkout-payment-note" aria-live="polite">
                <span className="material-symbols-rounded">{selectedPayment.icon}</span>
                <div>
                  <strong>{selectedPayment.label}</strong>
                  <p>{selectedPayment.description}</p>
                </div>
              </div>
              {['bank-transfer', 'usdt'].includes(paymentMethod) ? (
                <div className="checkout-bank-panel">
                  {paymentMethod === 'bank-transfer' ? (
                    <>
                      <div>
                        <span>Bank</span>
                        <strong>{bankDetails.bankName}</strong>
                      </div>
                      <div>
                        <span>Account name</span>
                        <strong>{bankDetails.accountName}</strong>
                      </div>
                      <div>
                        <span>Account number</span>
                        <strong>{bankDetails.accountNumber}</strong>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <span>Network</span>
                        <strong>{usdtDetails.network}</strong>
                      </div>
                      <div>
                        <span>Wallet address</span>
                        <strong>{usdtDetails.walletAddress}</strong>
                      </div>
                    </>
                  )}
                  <div>
                    <span>Amount</span>
                    <strong>{paymentMethod === 'usdt' ? `${usdtAmount} USDT` : formatPrice(total)}</strong>
                  </div>
                  <div className="checkout-reference">
                    <span>Use reference</span>
                    <strong>{orderId}</strong>
                  </div>
                  <label className="checkout-receipt-upload">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(event) => setReceiptName(event.target.files?.[0]?.name ?? '')}
                    />
                    <span className="material-symbols-rounded">add_circle</span>
                    <strong>{receiptName || 'Upload transfer receipt'}</strong>
                  </label>
                </div>
              ) : null}
            </div>

            <div className="checkout-terms legal-accept">
            <input type="checkbox" id="acceptTerms" name="terms" value="2026-04-05" required checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
            <div>
              <label htmlFor="acceptTerms">I agree to Subly’s <a href="/terms-of-service" target="_blank" rel="noopener noreferrer">Terms of Service</a>. Delivery starts after payment confirmation.</label>
              <small>Read the <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>. Links open in a new tab.</small>
            </div>
          </div>

            <a
              className={`checkout-complete ${accepted && checkoutItems.length > 0 ? '' : 'is-disabled'}`}
              href={accepted && checkoutItems.length > 0 ? completeHref : undefined}
              target={['whatsapp-order', 'telegram-order'].includes(paymentMethod) && accepted && checkoutItems.length > 0 ? '_blank' : undefined}
              rel={['whatsapp-order', 'telegram-order'].includes(paymentMethod) && accepted && checkoutItems.length > 0 ? 'noreferrer' : undefined}
              aria-disabled={!accepted || checkoutItems.length === 0} onClick={handleComplete}
            >
              {paymentMethod === 'whatsapp-order'
                ? 'Send WhatsApp Order'
                  : paymentMethod === 'telegram-order'
                    ? 'Send Telegram Order'
                  : paymentMethod === 'bank-transfer' || paymentMethod === 'usdt'
                    ? 'Submit Payment Proof'
                    : isSignedIn ? 'Pay with Subly Points' : 'Login to Use Points'}
              <span className="material-symbols-rounded">{selectedPayment.icon}</span>
            </a>
            <a className="checkout-fail-preview" href={checkoutItems.length > 0 ? `/order/failed?items=${itemsQuery}${promoQuery}` : '/order/failed'}>
              Preview failed payment state
            </a>
          </form>

          <aside id="summary" className="checkout-summary">
            <div className="checkout-panel-head">
              <span className="material-symbols-rounded">receipt_long</span>
              <div>
                <p>Summary</p>
                <h2>Your order</h2>
              </div>
            </div>

            {checkoutItems.length > 0 ? (
              <div className="checkout-items">
                {checkoutItems.map((product) => (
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
                      <h3>{product.name}</h3>
                      <p>{product.delivery}, Qty {product.quantity}</p>
                    </div>
                    <strong>{formatPrice(product.price * product.quantity)}</strong>
                  </article>
                ))}
              </div>
            ) : (
              <div className="checkout-empty">
                <span className="material-symbols-rounded">shopping_bag</span>
                <h3>No checkout items yet</h3>
                <p>Add a product to your cart before completing payment.</p>
                <a href="/shop">Browse products</a>
              </div>
            )}

            <div className="checkout-lines">
              <div>
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <div>
                <span>Service fee</span>
                <strong>{formatPrice(serviceFee)}</strong>
              </div>
              <div>
                <span>You save</span>
                <strong className="checkout-savings">{formatPrice(savings)}</strong>
              </div>
              {promoResult.isValid ? (
                <div>
                  <span>Promo {promoResult.code}</span>
                  <strong className="checkout-savings">-{formatPrice(promoDiscount)}</strong>
                </div>
              ) : null}
            </div>

            <div className="checkout-total">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            {promoResult.isValid ? (
              <div className="checkout-promo-applied">
                <span className="material-symbols-rounded">confirmation_number</span>
                <p>{promoResult.code} applied. Your total already includes this discount.</p>
              </div>
            ) : null}

            <div className="checkout-trust">
              <span><i className="material-symbols-rounded">shield_lock</i> Secure payment flow</span>
              <span><i className="material-symbols-rounded">support_agent</i> WhatsApp delivery support</span>
              <span><i className="material-symbols-rounded">schedule</i> 30 min to 6 hours delivery</span>
            </div>
          </aside>
        </section>
      </main>
    </div>
  )
}

export default CheckoutPage
