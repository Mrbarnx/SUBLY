import { useState } from 'react'
import CurrencySelector from './CurrencySelector.jsx'
import AppLogo from './components/AppLogo.jsx'
import { useCurrency } from './currency.js'
import { getAvailabilityLabel, getBuyLink, getCartLink, getSavingsPercent, useProducts } from './productData.js'

const trustBadges = [
  ['verified', 'Verified access'],
  ['bolt', 'Fast delivery'],
  ['shield_lock', 'Refund protected'],
  ['support_agent', 'Support available'],
]

const detailNotes = [
  ['payments', 'Payment confirmation', 'Delivery starts after your payment is confirmed by Subly.'],
  ['alternate_email', 'Delivery details', 'Access details are sent through your delivery email or WhatsApp support thread.'],
  ['inventory_2', 'Slot availability', 'Limited products depend on the remaining slots shown on this page.'],
  ['restart_alt', 'Support window', 'If access changes during the validity period, contact support for help.'],
]

const ProductDetailPage = ({ slug }) => {
  const [quantity, setQuantity] = useState(1)
  const { currency, setCurrency, formatPrice } = useCurrency()
  const [products] = useProducts()
  const activeProducts = products.filter((item) => item.active)
  const product = activeProducts.find((item) => item.slug === slug)

  if (!product) {
    return (
      <div className="product-page product-page--missing">
        <div className="shop-ambient" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <main className="product-missing-card">
          <span className="material-symbols-rounded">search_off</span>
          <h1>Product not found</h1>
          <p>The tool you are looking for may have moved or is temporarily unavailable.</p>
          <a href="/shop">Back to shop</a>
        </main>
      </div>
    )
  }

  const isOutOfStock = product.status === 'out-of-stock' || product.stock <= 0
  const variants = activeProducts
    .filter((item) => item.slug !== product.slug && item.name === product.name)
    .sort((a, b) => a.price - b.price)
  const relatedProducts = activeProducts
    .filter((item) => item.slug !== product.slug && item.category === product.category)
    .concat(activeProducts.filter((item) => item.slug !== product.slug && item.category !== product.category))
    .slice(0, 4)

  const updateQuantity = (nextQuantity) => {
    const normalizedQuantity = Number.isNaN(nextQuantity) ? 1 : nextQuantity
    setQuantity(Math.max(1, Math.min(Math.max(1, product.stock), normalizedQuantity)))
  }

  return (
    <div className="product-page">
      <div className="shop-ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <header className="product-nav">
        <a href="/shop">
          <span className="material-symbols-rounded">arrow_back</span>
          Back to shop
        </a>
        <div className="product-nav-actions">
          <CurrencySelector currency={currency} onCurrencyChange={setCurrency} />
          <a href="/login" className="product-nav-login">Login</a>
        </div>
      </header>

      <main className="product-main">
        <section className="product-detail-grid product-detail-grid--text">
          <article className="product-info-panel product-info-panel--wide">
            <div className="product-title-lockup">
              <AppLogo name={product.name} label={product.imageLabel} type={product.visual} />
              <div>
                <p className="product-eyebrow">{product.badge}, {product.duration}</p>
                <h1>{product.name}</h1>
              </div>
            </div>
            <p className="product-description">{product.description}</p>

            <div className="product-status-row">
              <span>
                <i className="material-symbols-rounded">sell</i>
                {product.category}
              </span>
              <span>
                <i className="material-symbols-rounded">schedule</i>
                {product.duration}
              </span>
              <span>
                <i className="material-symbols-rounded">inventory_2</i>
                {getAvailabilityLabel(product)}
              </span>
              <span className={isOutOfStock ? 'is-out' : ''}>
                <i className="material-symbols-rounded">{isOutOfStock ? 'block' : 'check_circle'}</i>
                {isOutOfStock ? 'Out of Stock' : 'In Stock'}
              </span>
            </div>

            <div className="product-price-row">
              <strong>{formatPrice(product.price)}</strong>
              <del>{formatPrice(product.oldPrice)}</del>
              <span>Save {getSavingsPercent(product)}%</span>
            </div>

            <div className="product-delivery">
              <span className="material-symbols-rounded">schedule</span>
              <div>
                <strong>Estimated delivery</strong>
                <p>{product.delivery}, valid for {product.duration}</p>
              </div>
            </div>

            {variants.length > 0 ? (
              <div className="product-variants">
                <div>
                  <strong>Other options</strong>
                  <p>Compare available durations and bundles for this product.</p>
                </div>
                <div className="product-variant-grid">
                  {variants.map((variant) => (
                    <a href={`/product/${variant.slug}`} key={variant.slug}>
                      <span>{variant.badge}</span>
                      <strong>{variant.duration}</strong>
                      <small>{formatPrice(variant.price)}</small>
                    </a>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="product-quantity">
              <div>
                <strong>Quantity</strong>
                <p>Choose how many limited access slots you want.</p>
              </div>
              <div className="product-quantity-control">
                <button type="button" onClick={() => updateQuantity(quantity - 1)} aria-label="Decrease quantity">
                  <span className="material-symbols-rounded">remove</span>
                </button>
                <input
                  type="number"
                  min="1"
                  max={Math.max(1, product.stock)}
                  value={quantity}
                  onChange={(event) => updateQuantity(Number(event.target.value))}
                  aria-label="Quantity"
                />
                <button type="button" onClick={() => updateQuantity(quantity + 1)} aria-label="Increase quantity">
                  <span className="material-symbols-rounded">add</span>
                </button>
              </div>
            </div>

            <div className="product-trust-row">
              {trustBadges.map(([icon, label]) => (
                <span key={label}>
                  <span className="material-symbols-rounded">{icon}</span>
                  {label}
                </span>
              ))}
            </div>

            <div className="product-detail-notes">
              {detailNotes.map(([icon, title, copy]) => (
                <article key={title}>
                  <span className="material-symbols-rounded">{icon}</span>
                  <div>
                    <strong>{title}</strong>
                    <p>{copy}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className="product-writeup-grid">
              <section className="product-includes">
                <h2>Features</h2>
                <ul>
                  {product.features.map((item) => (
                    <li key={item}>
                      <span className="material-symbols-rounded">check_circle</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="product-includes">
                <h2>What's included</h2>
                <ul>
                  {product.includes.map((item) => (
                    <li key={item}>
                      <span className="material-symbols-rounded">task_alt</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div className="product-actions">
              <a className={`product-buy-btn ${isOutOfStock ? 'is-disabled' : ''}`} href={isOutOfStock ? '#' : getBuyLink(product, quantity)}>Buy Now</a>
              <a className={`product-cart-btn ${isOutOfStock ? 'is-disabled' : ''}`} href={isOutOfStock ? '#' : getCartLink(product, quantity)}>
                <span className="material-symbols-rounded">add_shopping_cart</span>
                Add to Cart
              </a>
            </div>
          </article>
        </section>

        <section className="product-related product-related--text">
          <div className="product-section-head">
            <div>
              <p>Related products</p>
              <h2>Pairs well with {product.name}</h2>
            </div>
            <a href="/shop">View catalog</a>
          </div>

          <div className="product-related-row">
            {relatedProducts.map((item) => (
              <article key={item.slug}>
                <AppLogo name={item.name} label={item.imageLabel} type={item.visual} />
                <span>{item.category}</span>
                <h3>{item.name}</h3>
                <p>{item.duration}, {item.badge}</p>
                <div>
                  <strong>{formatPrice(item.price)}</strong>
                  <a href={`/product/${item.slug}`}>View</a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <div className="product-mobile-bar">
        <div>
          <strong>{formatPrice(product.price * quantity)}</strong>
          <span>{product.duration}, Qty {quantity}, Save {getSavingsPercent(product)}%</span>
        </div>
        <a href={isOutOfStock ? '#' : getCartLink(product, quantity)} aria-label={`Add ${product.name} to cart`}>
          <span className="material-symbols-rounded">add_shopping_cart</span>
        </a>
        <a href={isOutOfStock ? '#' : getBuyLink(product, quantity)}>{isOutOfStock ? 'Out of Stock' : 'Buy Now'}</a>
      </div>
    </div>
  )
}

export default ProductDetailPage
