import { useEffect, useMemo, useState } from 'react'
import { ShopVisual } from './ShopPage.jsx'
import CurrencySelector from './CurrencySelector.jsx'
import { useCurrency } from './currency.js'
import { useProducts } from './productData.js'
import { getPromoResult, usePromos } from './promoCodes.js'

const CART_STORAGE_KEY = 'sublyCartItems'

const cartSteps = [
  ['shopping_cart', 'Review cart'],
  ['payments', 'Choose payment'],
  ['task_alt', 'Receive access'],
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

const CartPage = ({ productSlug = '', quantity = 1 }) => {
  const { currency, setCurrency, formatPrice } = useCurrency()
  const [products] = useProducts()
  const [promos] = usePromos()
  const [cartItemsState, setCartItemsState] = useState(() => {
    const storedItems = readCartItems()
    const nextQuantity = Math.max(1, Number(quantity) || 1)

    if (!productSlug || !products.some((product) => product.slug === productSlug)) {
      return storedItems
    }

    if (storedItems.some((item) => item.slug === productSlug)) {
      return storedItems.map((item) => item.slug === productSlug ? { ...item, quantity: item.quantity + nextQuantity } : item)
    }

    return [...storedItems, { slug: productSlug, quantity: nextQuantity }]
  })
  const [promoCode, setPromoCode] = useState('')
  const [appliedPromoCode, setAppliedPromoCode] = useState('')

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItemsState))
  }, [cartItemsState])

  const cartItems = useMemo(
    () => cartItemsState
      .map((item) => {
        const product = products.find((productItem) => productItem.slug === item.slug)
        return product ? { ...product, quantity: item.quantity } : null
      })
      .filter(Boolean),
    [cartItemsState, products],
  )

  const itemCount = cartItems.reduce((sum, product) => sum + product.quantity, 0)
  const subtotal = cartItems.reduce((sum, product) => sum + product.price * product.quantity, 0)
  const originalTotal = cartItems.reduce((sum, product) => sum + product.oldPrice * product.quantity, 0)
  const savings = Math.max(0, originalTotal - subtotal)
  const promoResult = getPromoResult(appliedPromoCode, subtotal, promos)
  const previewPromoResult = getPromoResult(promoCode, subtotal, promos)
  const promoDiscount = promoResult.isValid && cartItems.length > 0 ? promoResult.discount : 0
  const total = Math.max(0, subtotal - promoDiscount)

  const removeItem = (slug) => {
    setCartItemsState((current) => current.filter((item) => item.slug !== slug))
  }

  const updateItemQuantity = (slug, nextQuantity) => {
    setCartItemsState((current) =>
      current.map((item) => {
        if (item.slug !== slug) return item

        const product = products.find((productItem) => productItem.slug === slug)
        const maxQuantity = Math.max(1, product?.stock ?? 99)
        return { ...item, quantity: Math.max(1, Math.min(maxQuantity, Number(nextQuantity) || 1)) }
      }),
    )
  }

  const checkoutHref = cartItems.length > 0
    ? `/checkout?items=${cartItems.map((item) => `${item.slug}:${item.quantity}`).join(',')}${promoResult.isValid ? `&promo=${promoResult.code}` : ''}`
    : '/shop'

  return (
    <div className="cart-page">
      <div className="shop-ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <header className="cart-nav">
        <a href="/shop">
          <span className="material-symbols-rounded">arrow_back</span>
          Continue shopping
        </a>
        <div className="cart-nav-actions">
          <CurrencySelector currency={currency} onCurrencyChange={setCurrency} />
          <a href="/dashboard">Dashboard</a>
        </div>
      </header>

      <main className="cart-main">
        <section className="cart-header">
          <p>Checkout prep</p>
          <h1>Your cart</h1>
          <span>{itemCount} item{itemCount === 1 ? '' : 's'}</span>
        </section>

        <section className="cart-progress" aria-label="Checkout progress">
          {cartSteps.map(([icon, label], index) => (
            <article className={index === 0 ? 'is-active' : ''} key={label}>
              <span className="material-symbols-rounded">{icon}</span>
              <strong>{label}</strong>
            </article>
          ))}
        </section>

        <section className="cart-layout">
          <div className="cart-items-panel">
            {cartItems.length > 0 ? (
              cartItems.map((product) => (
                <article className="cart-item" key={product.slug}>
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
                    <p>{product.description}</p>
                    <div className="cart-item-tags">
                      <small>{product.duration}</small>
                      <small>{product.badge}</small>
                      <small>{product.delivery}</small>
                    </div>
                  </div>
                  <div className="cart-item-price">
                    <strong>{formatPrice(product.price * product.quantity)}</strong>
                    <del>{formatPrice(product.oldPrice)}</del>
                    <div className="cart-quantity-control">
                      <button type="button" onClick={() => updateItemQuantity(product.slug, product.quantity - 1)} aria-label={`Decrease ${product.name} quantity`}>
                        <span className="material-symbols-rounded">remove</span>
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={Math.max(1, product.stock)}
                        value={product.quantity}
                        onChange={(event) => updateItemQuantity(product.slug, Number(event.target.value))}
                        aria-label={`${product.name} quantity`}
                      />
                      <button type="button" onClick={() => updateItemQuantity(product.slug, product.quantity + 1)} aria-label={`Increase ${product.name} quantity`}>
                        <span className="material-symbols-rounded">add</span>
                      </button>
                    </div>
                  </div>
                  <button type="button" onClick={() => removeItem(product.slug)} aria-label={`Remove ${product.name}`}>
                    <span className="material-symbols-rounded">delete</span>
                  </button>
                </article>
              ))
            ) : (
              <div className="cart-empty">
                <span className="material-symbols-rounded">shopping_cart_off</span>
                <h2>Your cart is waiting.</h2>
                <p>Add a tool from the shop and it will appear here with pricing, savings, and checkout details.</p>
                <a href="/shop">Browse products</a>
              </div>
            )}
          </div>

          <aside className="cart-summary">
            <div className="cart-summary-head">
              <span className="material-symbols-rounded">receipt_long</span>
              <div>
                <p>Order summary</p>
                <h2>Ready when you are</h2>
              </div>
            </div>

            <div className="cart-summary-lines">
              <div>
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <div>
                <span>Subly savings</span>
                <strong className="cart-savings">-{formatPrice(savings)}</strong>
              </div>
              <div>
                <span>Promo discount</span>
                <strong>{promoDiscount > 0 ? `-${formatPrice(promoDiscount)}` : formatPrice(0)}</strong>
              </div>
            </div>

            <form
              className="cart-promo"
              onSubmit={(event) => {
                event.preventDefault()
                const nextPromo = getPromoResult(promoCode, subtotal, promos)
                setAppliedPromoCode(nextPromo.isValid ? nextPromo.code : '')
              }}
            >
              <input
                type="text"
                value={promoCode}
                onChange={(event) => setPromoCode(event.target.value)}
                placeholder="Promo code"
              />
              <button type="submit">Apply</button>
            </form>
            <p className={`cart-promo-note ${appliedPromoCode && promoResult.isValid ? 'is-valid' : ''}`}>
              {appliedPromoCode && promoResult.isValid
                ? `${promoResult.message} You saved ${formatPrice(promoDiscount)}.`
                : promoCode
                  ? previewPromoResult.message
                  : 'Enter a promo code if you have one.'}
            </p>
            {appliedPromoCode && promoResult.isValid ? (
              <button className="cart-remove-promo" type="button" onClick={() => setAppliedPromoCode('')}>
                Remove promo
              </button>
            ) : null}

            <div className="cart-total">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <a className="cart-checkout-btn" href={checkoutHref}>
              {cartItems.length > 0 ? 'Proceed to Checkout' : 'Go to Shop'}
              <span className="material-symbols-rounded">arrow_forward</span>
            </a>

            <div className="cart-trust">
              <span><i className="material-symbols-rounded">verified</i> Verified access</span>
              <span><i className="material-symbols-rounded">shield_lock</i> Refund protected</span>
              <span><i className="material-symbols-rounded">support_agent</i> WhatsApp support</span>
              <span><i className="material-symbols-rounded">schedule</i> Delivery after confirmation</span>
            </div>
          </aside>
        </section>
      </main>
    </div>
  )
}

export default CartPage
