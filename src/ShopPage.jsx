import { useEffect, useMemo, useRef, useState } from 'react'
import CurrencySelector from './CurrencySelector.jsx'
import { getAuthUser, signOutDemoUser } from './authState.js'
import { getAppLogoKey } from './appLogoUtils.js'
import AppLogo from './components/AppLogo.jsx'
import SublyLogo from './components/SublyLogo.jsx'
import { useCurrency } from './currency.js'
import { getAvailabilityLabel, getCartLink, getSavingsPercent, productCategories, useProducts } from './productData.js'
import { whatsappProductHelpLink, whatsappSupportLink } from './whatsapp.js'

const whatsappLink = whatsappSupportLink
const whatsappHelpLink = whatsappProductHelpLink

const sortOptions = [
  ['popular', 'Popular'],
  ['price-low', 'Price Low to High'],
  ['price-high', 'Price High to Low'],
  ['savings', 'Savings'],
]

export const ShopVisual = ({ type, label, imageUrl, imageFit = 'cover', imagePosition = 'center', productName = '' }) => {
  const brandKey = getAppLogoKey(productName, label, type)

  return (
    <div className={`shop-visual shop-visual--${type} shop-visual-brand shop-visual-brand--${brandKey}`} aria-hidden="true">
      {imageUrl ? (
        <img src={imageUrl} alt="" style={{ objectFit: imageFit, objectPosition: imagePosition }} />
      ) : (
        <AppLogo name={productName} label={label} type={type} />
      )}
      {label ? <span className="shop-visual-label">{label}</span> : null}
    </div>
  )
}

const ShopPage = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [activeShelf, setActiveShelf] = useState('all')
  const [sortBy, setSortBy] = useState('popular')
  const [currentPage, setCurrentPage] = useState(1)
  const [authUser, setAuthUser] = useState(getAuthUser)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const recommendationRailRef = useRef(null)
  const { currency, setCurrency, formatPrice } = useCurrency()
  const [products] = useProducts()
  const activeProducts = useMemo(() => products.filter((product) => product.active), [products])
  const featuredDeals = useMemo(() => activeProducts.filter((product) => product.featured).slice(0, 6), [activeProducts])
  const popularProducts = useMemo(() => [...activeProducts].sort((a, b) => b.popular - a.popular).slice(0, 6), [activeProducts])
  const bestValueProducts = useMemo(() => activeProducts.filter((product) => product.bestValue).slice(0, 6), [activeProducts])
  const categoryCounts = useMemo(
    () =>
      productCategories.reduce((counts, [, label]) => {
        counts[label] = label === 'All' ? activeProducts.length : activeProducts.filter((product) => product.category === label).length
        return counts
      }, {}),
    [activeProducts],
  )
  const recommendedProducts = useMemo(
    () =>
      [...activeProducts]
        .filter((product) => product.status !== 'out-of-stock' && product.stock > 0)
        .sort((a, b) => getSavingsPercent(b) + b.popular / 100 - (getSavingsPercent(a) + a.popular / 100))
        .slice(0, 12),
    [activeProducts],
  )
  const newArrivalProducts = useMemo(() => activeProducts.slice(-6).reverse(), [activeProducts])

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return activeProducts
      .filter((product) => {
        const matchesCategory = activeCategory === 'All' || product.category === activeCategory
        const matchesShelf =
          activeShelf === 'all' ||
          (activeShelf === 'featured' && product.featured) ||
          (activeShelf === 'best-value' && product.bestValue) ||
          (activeShelf === 'new' && newArrivalProducts.some((item) => item.slug === product.slug))
        const matchesSearch =
          !normalizedQuery ||
          product.name.toLowerCase().includes(normalizedQuery) ||
          product.category.toLowerCase().includes(normalizedQuery) ||
          product.description.toLowerCase().includes(normalizedQuery) ||
          product.features.some((feature) => feature.toLowerCase().includes(normalizedQuery))

        return matchesCategory && matchesShelf && matchesSearch
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price
        if (sortBy === 'price-high') return b.price - a.price
        if (sortBy === 'savings') return getSavingsPercent(b) - getSavingsPercent(a)
        return b.popular - a.popular
      })
  }, [activeCategory, activeProducts, newArrivalProducts, searchQuery, sortBy, activeShelf])

  const productsPerPage = 9
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / productsPerPage))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const visibleProducts = filteredProducts.slice((safeCurrentPage - 1) * productsPerPage, safeCurrentPage * productsPerPage)
  const isSignedIn = Boolean(authUser)

  useEffect(() => {
    const refreshAuth = () => setAuthUser(getAuthUser())

    window.addEventListener('storage', refreshAuth)
    window.addEventListener('subly-auth-updated', refreshAuth)

    return () => {
      window.removeEventListener('storage', refreshAuth)
      window.removeEventListener('subly-auth-updated', refreshAuth)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen])

  const handleCategoryChange = (category) => {
    setActiveCategory(category)
    setActiveShelf('all')
    setCurrentPage(1)
  }

  const handleShelfChange = (shelf) => {
    setActiveShelf(shelf)
    if (shelf !== 'all') setActiveCategory('All')
    setCurrentPage(1)
  }

  const handleRecommendationScroll = (direction) => {
    const rail = recommendationRailRef.current
    if (!rail) return

    rail.scrollBy({
      left: direction * Math.max(rail.clientWidth * 0.92, 280),
      behavior: 'smooth',
    })
  }

  const handleCardPointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100

    event.currentTarget.style.setProperty('--card-x', `${x.toFixed(1)}%`)
    event.currentTarget.style.setProperty('--card-y', `${y.toFixed(1)}%`)
  }

  const renderProductCard = (product, compact = false) => {
    const isUnavailable = product.status === 'out-of-stock' || product.stock <= 0

    return (
      <article className={`shop-product-card ${compact ? 'shop-product-card--compact' : ''}`} key={product.slug} onPointerMove={handleCardPointerMove}>
        <a className="shop-card-visual-link" href={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
          <ShopVisual
            type={product.visual}
            label={product.imageLabel}
            imageUrl={product.imageUrl}
            imageFit={product.imageFit}
            imagePosition={product.imagePosition}
            productName={product.name}
          />
        </a>
        <div className="shop-product-meta">
          <span>{product.category}</span>
          <span>{product.badge || getAvailabilityLabel(product)}</span>
        </div>
        <h3><a href={`/product/${product.slug}`}>{product.name}</a></h3>
        <p>{product.category} / {product.duration}</p>
        <div className="shop-rating-row">
          <span className="material-symbols-rounded">star</span>
          <strong>{(4.5 + Math.min(100, product.popular) / 250).toFixed(1)}</strong>
          <small>({Math.max(1, Math.round(product.popular * 24)).toLocaleString()} reviews)</small>
        </div>
        <div className="shop-product-price">
          <strong>{formatPrice(product.price)}</strong>
          {product.oldPrice > 0 ? <del>{formatPrice(product.oldPrice)}</del> : null}
        </div>
        <p className="shop-delivery-line">
          <span className="material-symbols-rounded">bolt</span>
          {product.delivery ?? 'Instant Delivery'}
        </p>
        <div className="shop-product-actions">
          <a
            className={`shop-cart-btn ${isUnavailable ? 'is-disabled' : ''}`}
            href={isUnavailable ? '#' : getCartLink(product)}
            aria-label={`Add ${product.name} to cart`}
          >
            <span className="material-symbols-rounded">add_shopping_cart</span>
          </a>
          <a className="shop-buy-btn" href={`/product/${product.slug}`}>Buy Now</a>
        </div>
      </article>
    )
  }

  return (
    <div className="shop-page min-h-screen">
      <div className="shop-ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <header className="shop-nav">
        <a href="/" className="shop-brand" aria-label="Subly home">
          <SublyLogo />
        </a>
        <nav className="shop-nav-links" aria-label="Shop navigation">
          <a className="is-active" href="/shop">Shop</a>
          <a href="#categories">Categories</a>
          <a href="#deals">Deals</a>
          <a href={whatsappHelpLink} target="_blank" rel="noreferrer">Help</a>
        </nav>
        <div className="shop-nav-actions">
          <a href="/cart" aria-label="Cart">
            <span className="material-symbols-rounded">shopping_cart</span>
          </a>
          {isSignedIn ? (
            <a className="shop-wallet-shortcut" href="/wallet" aria-label="Deposit wallet">
              <span className="material-symbols-rounded">account_balance_wallet</span>
            </a>
          ) : null}
          <details className="shop-account-menu">
            <summary aria-label="Account menu">
              <span className="material-symbols-rounded">{isSignedIn ? 'account_circle' : 'person'}</span>
              <strong>{isSignedIn ? 'Account' : 'Guest'}</strong>
              <span className="material-symbols-rounded">expand_more</span>
            </summary>
            <div>
              {isSignedIn ? (
                <>
                  <a href="/profile"><span className="material-symbols-rounded">person</span>Profile</a>
                  <a href="/dashboard"><span className="material-symbols-rounded">dashboard</span>Dashboard</a>
                  <a href="/settings"><span className="material-symbols-rounded">settings</span>Settings</a>
                  <a
                    href="/shop"
                    onClick={() => {
                      signOutDemoUser()
                      setAuthUser(null)
                    }}
                  >
                    <span className="material-symbols-rounded">logout</span>
                    Logout
                  </a>
                </>
              ) : (
                <>
                  <a href="/login?redirect=%2Fprofile"><span className="material-symbols-rounded">person</span>Profile</a>
                  <a href="/login?redirect=%2Fdashboard"><span className="material-symbols-rounded">dashboard</span>Dashboard</a>
                  <a href="/login"><span className="material-symbols-rounded">login</span>Login</a>
                  <a href="/signup"><span className="material-symbols-rounded">person_add</span>Sign Up</a>
                </>
              )}
            </div>
          </details>
          <CurrencySelector currency={currency} onCurrencyChange={setCurrency} />
          <button
            className="shop-mobile-menu-button"
            type="button"
            aria-expanded={isMobileMenuOpen}
            aria-controls="shop-mobile-menu"
            aria-label="Open menu"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`shop-mobile-menu-layer ${isMobileMenuOpen ? 'is-open' : ''}`} aria-hidden={!isMobileMenuOpen}>
        <button className="shop-mobile-menu-backdrop" type="button" aria-label="Close menu" onClick={() => setIsMobileMenuOpen(false)} />
        <aside id="shop-mobile-menu" className="shop-mobile-sheet" aria-label="Mobile navigation">
          <div className="shop-mobile-sheet-grabber" aria-hidden="true" />
          <div className="shop-mobile-sheet-head">
            <div>
              <p>{isSignedIn ? 'Signed in' : 'Guest mode'}</p>
              <h2>{isSignedIn ? 'Your Subly account' : 'Explore Subly'}</h2>
            </div>
            <button type="button" aria-label="Close menu" onClick={() => setIsMobileMenuOpen(false)}>
              <span className="material-symbols-rounded">close</span>
            </button>
          </div>

          <div className="shop-mobile-menu-grid">
            <a href="/shop" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">storefront</span>Shop</a>
            <a href="#categories" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">category</span>Categories</a>
            <a href="#deals" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">sell</span>Deals</a>
            <a href={whatsappHelpLink} target="_blank" rel="noreferrer" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">support_agent</span>Help</a>
            <a href="/cart" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">shopping_cart</span>Cart</a>
            <a href={isSignedIn ? '/dashboard' : '/login?redirect=%2Fdashboard'} onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">dashboard</span>Dashboard</a>
            {isSignedIn ? (
              <>
                <a href="/orders" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">receipt_long</span>Orders</a>
                <a href="/wallet" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">account_balance_wallet</span>Wallet</a>
                <a href="/referrals" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">group_add</span>Referrals</a>
                <a href="/profile" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">person</span>Profile</a>
                <a href="/settings" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">settings</span>Settings</a>
              </>
            ) : (
              <>
                <a href="/login?redirect=%2Fprofile" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">person</span>Profile</a>
                <a href="/login" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">login</span>Login</a>
                <a href="/signup" onClick={() => setIsMobileMenuOpen(false)}><span className="material-symbols-rounded">person_add</span>Sign Up</a>
              </>
            )}
          </div>

          <div className="shop-mobile-sheet-foot">
            <div>
              <span>Currency</span>
              <CurrencySelector currency={currency} onCurrencyChange={setCurrency} />
            </div>
            {isSignedIn ? (
              <a
                href="/shop"
                onClick={() => {
                  signOutDemoUser()
                  setAuthUser(null)
                  setIsMobileMenuOpen(false)
                }}
              >
                <span className="material-symbols-rounded">logout</span>
                Logout
              </a>
            ) : (
              <a href="/signup" onClick={() => setIsMobileMenuOpen(false)}>
                <span className="material-symbols-rounded">auto_awesome</span>
                Create account
              </a>
            )}
          </div>
        </aside>
      </div>

      <main className="shop-main">
        <section className="shop-hero">
          <div className="shop-hero-copy">
            <h1>Shop</h1>
          </div>
          <div className="shop-hero-panel" aria-hidden="true">
            <span>Shop</span>
            <div className="shop-hero-orbit">
              <i className="shop-hero-orb shop-hero-orb--one" />
              <i className="shop-hero-orb shop-hero-orb--two" />
              <i className="shop-hero-orb shop-hero-orb--three" />
              <i className="shop-hero-pill shop-hero-pill--one">
                <span className="material-symbols-rounded">bolt</span>
                Instant access
              </i>
              <i className="shop-hero-pill shop-hero-pill--two">
                <span className="material-symbols-rounded">verified_user</span>
                Verified tools
              </i>
              <i className="shop-hero-pill shop-hero-pill--three">
                <span className="material-symbols-rounded">auto_awesome</span>
                Smart picks
              </i>
            </div>
          </div>
        </section>

        <section className="shop-shell" aria-label="Subly shop catalog">
        <div className="shop-control-card" aria-label="Search products">
          <div>
            <h2>Give All You Need</h2>
            <p>{filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'} ready for smarter access.</p>
          </div>
          <label className="shop-search">
            <span className="material-symbols-rounded">search</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search on Subly"
            />
            {searchQuery ? (
              <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search">
                <span className="material-symbols-rounded">close</span>
              </button>
            ) : null}
          </label>
          <button className="shop-search-submit" type="button" aria-label="Search products">
            <span className="material-symbols-rounded">arrow_forward</span>
            <span>Search</span>
          </button>
        </div>

        <div id="catalog" className="shop-store-layout">
          <aside id="categories" className="shop-sidebar" aria-label="Store filters">
            <div className="shop-sidebar-head">
              <h2>Category</h2>
              <span>{activeProducts.length}</span>
            </div>
            <details className="shop-filter-group" open>
              <summary>
                <span className="material-symbols-rounded">apps</span>
                All Product
                <b>{activeProducts.length}</b>
                <i className="material-symbols-rounded">expand_more</i>
              </summary>
              <button className={activeCategory === 'All' && activeShelf === 'all' ? 'is-active' : ''} type="button" onClick={() => handleCategoryChange('All')}>
                <span className="material-symbols-rounded">grid_view</span>
                All Products
                <small>{categoryCounts.All}</small>
              </button>
              {productCategories.filter(([, label]) => label !== 'All').map(([icon, label]) => (
                <button
                  className={activeCategory === label ? 'is-active' : ''}
                  type="button"
                  key={label}
                  onClick={() => handleCategoryChange(label)}
                >
                  <span className="material-symbols-rounded">{icon}</span>
                  {label}
                  <small>{categoryCounts[label]}</small>
                </button>
              ))}
            </details>
            <details className="shop-filter-group" open>
              <summary>
                <span className="material-symbols-rounded">tune</span>
                Smart Filters
                <i className="material-symbols-rounded">expand_more</i>
              </summary>
              <button className={activeShelf === 'featured' ? 'is-active' : ''} type="button" onClick={() => handleShelfChange('featured')}>
                <span className="material-symbols-rounded">auto_awesome</span>
                Featured Deals
              </button>
              <button className={activeShelf === 'best-value' ? 'is-active' : ''} type="button" onClick={() => handleShelfChange('best-value')}>
                <span className="material-symbols-rounded">sell</span>
                Best Value
              </button>
              <button className={activeShelf === 'new' ? 'is-active' : ''} type="button" onClick={() => handleShelfChange('new')}>
                <span className="material-symbols-rounded">fiber_new</span>
                New Arrivals
              </button>
            </details>
          </aside>

          <div className="shop-products-area">
            <div className="shop-products-topbar">
              <div>
                <p>Product catalog</p>
                <h2>Find your next tool</h2>
              </div>
              <div>
                <CurrencySelector currency={currency} onCurrencyChange={setCurrency} />
              </div>
            </div>

            {visibleProducts.length > 0 ? (
              <>
                <div className="shop-product-grid">
                  {visibleProducts.map((product) => renderProductCard(product))}
                </div>

                <div className="shop-pagination">
                  <button type="button" disabled={safeCurrentPage <= 1} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}>
                    <span className="material-symbols-rounded">arrow_back</span>
                    Previous
                  </button>
                  <div className="shop-pagination-pages" aria-label="Product pages">
                    {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                      <button
                        type="button"
                        className={page === safeCurrentPage ? 'is-active' : ''}
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        aria-label={`Go to page ${page}`}
                        aria-current={page === safeCurrentPage ? 'page' : undefined}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  <button type="button" disabled={safeCurrentPage >= totalPages} onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}>
                    Next
                    <span className="material-symbols-rounded">arrow_forward</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="shop-no-results">
                <span className="material-symbols-rounded">search_off</span>
                <h3>No matching tools found</h3>
                <p>Try another search or reset the filters to browse popular products.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setActiveCategory('All')
                    setActiveShelf('all')
                    setSortBy('popular')
                    setCurrentPage(1)
                  }}
                >
                  Browse popular products
                </button>
              </div>
            )}
          </div>
        </div>
        </section>

        <section className="shop-recommendations" id="deals">
          <div className="shop-section-head">
            <h2>Explore our recommendations</h2>
            <div className="shop-recommendation-controls" aria-label="Recommendation controls">
              <button type="button" onClick={() => handleRecommendationScroll(-1)} aria-label="Previous recommendations">
                <span className="material-symbols-rounded">arrow_back</span>
              </button>
              <a href="#catalog">
                View more
                <span className="material-symbols-rounded">arrow_forward</span>
              </a>
              <button type="button" onClick={() => handleRecommendationScroll(1)} aria-label="Next recommendations">
                <span className="material-symbols-rounded">arrow_forward</span>
              </button>
            </div>
          </div>
          <div className="shop-recommendation-row" ref={recommendationRailRef}>
            {recommendedProducts.map((product) => renderProductCard(product, true))}
          </div>
        </section>

        <section className="shop-newsletter">
          <div>
            <h2>Ready to Discover More Digital Tools?</h2>
            <p>Get curated tools, restock alerts, and new Subly deals delivered to your inbox.</p>
            <form>
              <input type="email" placeholder="Your email" aria-label="Email address" />
              <button type="submit">Send</button>
            </form>
          </div>
          <p>
            Subly helps creators, students, builders, and businesses access the tools they need without paying inflated prices.
          </p>
        </section>
      </main>

      <main className="shop-legacy-hidden" aria-hidden="true">
        <section className="shop-hero">
          <div className="shop-orbit" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="shop-badge">
            <span className="material-symbols-rounded">bolt</span>
            New deals every Friday
          </div>
          <h1>
            Pay Less.
            <span>Build More.</span>
          </h1>
          <p>
            A curated marketplace for AI, creator, developer, learning, privacy, entertainment, and verification tools.
            Pick a product, choose your duration, and let Subly handle delivery after confirmation.
          </p>
          <div className="shop-hero-actions">
            <a className="shop-primary-btn" href="#deals">Explore Deals</a>
            <a className="shop-secondary-btn" href="/#policies">How it Works</a>
          </div>
        </section>

        <section id="deals" className="shop-section shop-featured">
          <div className="shop-section-head">
            <h2>Featured Deals</h2>
            <div className="shop-arrows" aria-hidden="true">
              <a href="#catalog"><span className="material-symbols-rounded">chevron_left</span></a>
              <a href="#catalog"><span className="material-symbols-rounded">chevron_right</span></a>
            </div>
          </div>

          <div className="shop-featured-row">
            {featuredDeals.map((deal) => (
              <article className="shop-deal-card" key={deal.name} onPointerMove={handleCardPointerMove}>
                <a className="shop-card-visual-link" href={`/product/${deal.slug}`} aria-label={`View ${deal.name}`}>
                  <ShopVisual
                    type={deal.visual}
                    label={deal.imageLabel}
                    imageUrl={deal.imageUrl}
                    imageFit={deal.imageFit}
                    imagePosition={deal.imagePosition}
                    productName={deal.name}
                  />
                </a>
                <div className="shop-card-title">
                  <h3><a href={`/product/${deal.slug}`}>{deal.name}</a></h3>
                  <span>{deal.badge}</span>
                </div>
                <p>{deal.description}</p>
                <div className="shop-card-tags">
                  <span>{deal.category}</span>
                  <span>{deal.duration}</span>
                </div>
                <div className="shop-card-bottom">
                  <div>
                    <strong>{formatPrice(deal.price)}</strong>
                    <del>{formatPrice(deal.oldPrice)}</del>
                  </div>
                  <a href={`/product/${deal.slug}`} aria-label={`View ${deal.name}`}>
                    <span className="material-symbols-rounded">visibility</span>
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="shop-section shop-market-strip">
          <div className="shop-section-head">
            <h2>Popular Right Now</h2>
            <a href="#catalog">View all</a>
          </div>
          <div className="shop-mini-grid">
            {popularProducts.map((product) => (
              <a href={`/product/${product.slug}`} key={product.slug}>
                <ShopVisual
                  type={product.visual}
                  label={product.imageLabel}
                  imageUrl={product.imageUrl}
                  imageFit={product.imageFit}
                  imagePosition={product.imagePosition}
                  productName={product.name}
                />
                <span>{product.badge}</span>
                <strong>{product.name}</strong>
                <small>{product.duration} · {formatPrice(product.price)}</small>
              </a>
            ))}
          </div>
        </section>

        <section className="shop-section shop-market-strip">
          <div className="shop-section-head">
            <h2>Best Value</h2>
            <a href="#catalog">Browse catalog</a>
          </div>
          <div className="shop-mini-grid">
            {bestValueProducts.map((product) => (
              <a href={`/product/${product.slug}`} key={product.slug}>
                <ShopVisual
                  type={product.visual}
                  label={product.imageLabel}
                  imageUrl={product.imageUrl}
                  imageFit={product.imageFit}
                  imagePosition={product.imagePosition}
                  productName={product.name}
                />
                <span>{product.badge}</span>
                <strong>{product.name}</strong>
                <small>{product.duration} · Save {getSavingsPercent(product)}%</small>
              </a>
            ))}
          </div>
        </section>

        <section id="categories" className="shop-category-pills" aria-label="Categories">
          {productCategories.map(([icon, label]) => (
            <button
              className={activeCategory === label ? 'is-active' : ''}
              type="button"
              key={label}
              onClick={() => handleCategoryChange(label)}
            >
              <span className="material-symbols-rounded">{icon}</span>
              {label}
            </button>
          ))}
        </section>

        <section id="catalog" className="shop-section shop-catalog">
          <div className="shop-catalog-head">
            <div>
              <p>Product catalog</p>
              <h2>Find your next tool</h2>
            </div>
            <span>{filteredProducts.length} result{filteredProducts.length === 1 ? '' : 's'}</span>
          </div>

          <div className="shop-catalog-toolbar">
            <label className="shop-search">
              <span className="material-symbols-rounded">search</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  setCurrentPage(1)
                }}
                placeholder="Search AI, Canva, X Premium, VPN..."
              />
              {searchQuery ? (
                <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search">
                  <span className="material-symbols-rounded">close</span>
                </button>
              ) : null}
            </label>

            <label className="shop-sort">
              <span>Sort</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                {sortOptions.map(([value, label]) => (
                  <option value={value} key={value}>{label}</option>
                ))}
              </select>
            </label>
          </div>

          {visibleProducts.length > 0 ? (
            <>
              <div className="shop-product-grid">
                {visibleProducts.map((product) => (
                  <article className="shop-product-card" key={product.slug} onPointerMove={handleCardPointerMove}>
                    <a className="shop-card-visual-link" href={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
                      <ShopVisual
                        type={product.visual}
                        label={product.imageLabel}
                        imageUrl={product.imageUrl}
                        imageFit={product.imageFit}
                        imagePosition={product.imagePosition}
                        productName={product.name}
                      />
                    </a>
                    <div className="shop-product-meta">
                      <span>{product.badge}</span>
                      <span>{getAvailabilityLabel(product)}</span>
                    </div>
                    <h3><a href={`/product/${product.slug}`}>{product.name}</a></h3>
                    <p>{product.description}</p>
                    <div className="shop-product-specs">
                      <span>{product.category}</span>
                      <span>{product.duration}</span>
                    </div>
                    <ul className="shop-product-features">
                      {product.features.slice(0, 3).map((feature) => (
                        <li key={feature}>
                          <span className="material-symbols-rounded">check</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="shop-product-price">
                      <strong>{formatPrice(product.price)}</strong>
                      <del>{formatPrice(product.oldPrice)}</del>
                      <span>Save {getSavingsPercent(product)}%</span>
                    </div>
                    <div className="shop-product-actions">
                      <a className="shop-buy-btn" href={`/product/${product.slug}`}>View Details</a>
                      <a
                        className={`shop-cart-btn ${product.status === 'out-of-stock' || product.stock <= 0 ? 'is-disabled' : ''}`}
                        href={product.status === 'out-of-stock' || product.stock <= 0 ? '#' : getCartLink(product)}
                        aria-label={`Add ${product.name} to cart`}
                      >
                        <span className="material-symbols-rounded">add_shopping_cart</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              {visibleProducts.length < filteredProducts.length ? (
                <div className="shop-load-more">
                  <button type="button" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}>
                    Load more
                    <span className="material-symbols-rounded">expand_more</span>
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="shop-no-results">
              <span className="material-symbols-rounded">search_off</span>
              <h3>No matching tools found</h3>
              <p>Try another search or reset the category filter to browse popular products.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setActiveCategory('All')
                  setSortBy('popular')
                  setCurrentPage(1)
                }}
              >
                Browse popular products
              </button>
            </div>
          )}
        </section>

        <section className="shop-stats" aria-label="Subly statistics">
          <div>
            <span className="material-symbols-rounded">groups</span>
            <strong>10k+</strong>
            <p>Happy customers</p>
          </div>
          <div>
            <span className="material-symbols-rounded">inventory_2</span>
            <strong>500+</strong>
            <p>Premium products</p>
          </div>
          <div>
            <span className="material-symbols-rounded">support_agent</span>
            <strong>24/7</strong>
            <p>Expert support</p>
          </div>
        </section>
      </main>

      <footer className="shop-footer">
        <div>
          <h3>Subly</h3>
          <p>The smartest way to scale your software stack without breaking the bank. Legitimate shared access for makers.</p>
          <div className="shop-socials" aria-hidden="true">
            <span className="material-symbols-rounded">public</span>
            <span className="material-symbols-rounded">hub</span>
            <span className="material-symbols-rounded">alternate_email</span>
          </div>
        </div>
        <div>
          <h4>Company</h4>
          <a href="/">About</a>
          <a href={whatsappLink} target="_blank" rel="noreferrer">Careers</a>
          <a href={whatsappLink} target="_blank" rel="noreferrer">Contact</a>
        </div>
        <div>
          <h4>Support</h4>
          <a href={whatsappHelpLink} target="_blank" rel="noreferrer">Help Center</a>
          <a href="/terms-of-service">Terms</a>
          <a href="/privacy-policy">Privacy</a>
        </div>
        <div>
          <h4>Legal</h4>
          <p>&copy; 2026 Subly. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default ShopPage
