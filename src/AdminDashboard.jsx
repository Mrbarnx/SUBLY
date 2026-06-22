import { useEffect, useMemo, useState } from 'react'
import CurrencySelector from './CurrencySelector.jsx'
import AppLogo from './components/AppLogo.jsx'
import { useCurrency } from './currency.js'
import {
  getAvailabilityLabel,
  productCategories,
  products as defaultProducts,
  resetStoredProducts,
  useProducts,
} from './productData.js'
import { defaultPromoCodes, normalizePromo, normalizePromoCode, resetStoredPromos, usePromos } from './promoCodes.js'
import { readStoredOrders, updateStoredOrder } from './orderStorage.js'
import { addPointsBalance, readPointsTransactions, updatePointsTransaction } from './pointsStorage.js'
import { processImageUpload } from './imageTools.js'
import { getActionErrorMessage, notifyError, notifySuccess } from './notifications.js'

const ADMIN_SESSION_KEY = 'sublyAdminUnlocked'
const ADMIN_PASSCODE = 'SUBLYOWNER'

const categories = productCategories.filter(([, label]) => label !== 'All').map(([, label]) => label)
const visuals = ['ai', 'design', 'vpn', 'stream', 'code', 'music', 'analytics', 'desk']
const availabilityTypes = [
  ['limited', 'Limited slots'],
  ['instant', 'Ready now'],
  ['on-demand', 'On request'],
]

const orderStatuses = ['Payment Review', 'Payment Confirmed', 'Processing', 'Delivered', 'Refunded']

const emptyProduct = {
  slug: '',
  name: '',
  category: 'AI Tools',
  description: '',
  price: 1000,
  oldPrice: 3000,
  badge: 'Premium',
  duration: '30 Days',
  imageLabel: 'Product Access',
  imageUrl: '',
  imageFit: 'cover',
  imagePosition: 'center',
  status: 'in-stock',
  availabilityType: 'limited',
  stock: 1,
  visual: 'ai',
  popular: 70,
  featured: false,
  active: true,
  delivery: '30 min to 6 hours',
  includes: ['Access slot', 'Setup guidance', 'Delivery support'],
  features: ['Premium Access', 'Fast Delivery', 'Support'],
}

const emptyPromo = {
  code: '',
  label: '',
  type: 'percent',
  value: 0.05,
  maxDiscount: 1000,
  minSubtotal: 5000,
  active: true,
}

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const createProductDraft = (product) => ({
  ...product,
  imageUrl: product.imageUrl ?? '',
  imageFit: product.imageFit ?? 'cover',
  imagePosition: product.imagePosition ?? 'center',
  includes: Array.isArray(product.includes) ? product.includes.join(', ') : product.includes,
  features: Array.isArray(product.features) ? product.features.join(', ') : product.features,
})

const AdminDashboard = () => {
  const [products, setProducts] = useProducts()
  const [promos, setPromos] = usePromos()
  const { currency, setCurrency, formatPrice } = useCurrency()
  const [isUnlocked, setIsUnlocked] = useState(() => window.localStorage.getItem(ADMIN_SESSION_KEY) === '1')
  const [passcode, setPasscode] = useState('')
  const [activeSlug, setActiveSlug] = useState(products[0]?.slug ?? '')
  const [draft, setDraft] = useState(() => createProductDraft(products[0] ?? emptyProduct))
  const [promoDraft, setPromoDraft] = useState(() => promos[0] ?? emptyPromo)
  const [activePromoCode, setActivePromoCode] = useState(promos[0]?.code ?? '')
  const [promoMode, setPromoMode] = useState('edit')
  const [mode, setMode] = useState('edit')
  const [notice, setNotice] = useState('')
  const [orders, setOrders] = useState(readStoredOrders)
  const [pointTransactions, setPointTransactions] = useState(readPointsTransactions)

  const activeProduct = products.find((product) => product.slug === activeSlug) ?? products[0]
  const lowSlotCount = products.filter((product) => product.active && product.stock > 0 && product.stock <= 3).length
  const activeCount = products.filter((product) => product.active).length
  const activePromoCount = promos.filter((promo) => promo.active).length
  const catalogValue = products.reduce((sum, product) => sum + product.price * product.stock, 0)

  const categoryCounts = useMemo(
    () =>
      categories.map((category) => ({
        category,
        count: products.filter((product) => product.category === category).length,
      })),
    [products],
  )

  const unlockAdmin = (event) => {
    event.preventDefault()

    if (passcode.trim() !== ADMIN_PASSCODE) {
      setNotice('Wrong passcode. Try the owner code again.')
      return
    }

    window.localStorage.setItem(ADMIN_SESSION_KEY, '1')
    setIsUnlocked(true)
    setNotice('Admin unlocked for this browser.')
  }

  const updateProduct = (slug, updates) => {
    setProducts(products.map((product) => (product.slug === slug ? { ...product, ...updates } : product)))
  }

  const startEdit = (product) => {
    setMode('edit')
    setActiveSlug(product.slug)
    setDraft(createProductDraft(product))
    setNotice(`Editing ${product.name}.`)
  }

  const startAdd = () => {
    setMode('add')
    setDraft(createProductDraft(emptyProduct))
    setNotice('Add a new tool to the catalog.')
  }

  const saveDraft = (event) => {
    event.preventDefault()

    const nextSlug = slugify(draft.slug || draft.name)
    if (!nextSlug) {
      setNotice('Add a product name before saving.')
      notifyError('Product save failed', 'Add a product name before saving.')
      return
    }

    const nextProduct = {
      ...draft,
      slug: nextSlug,
      price: Number(draft.price) || 0,
      oldPrice: Number(draft.oldPrice) || 0,
      imageUrl: draft.imageUrl || '',
      imageFit: draft.imageFit || 'cover',
      imagePosition: draft.imagePosition || 'center',
      stock: Math.max(0, Number(draft.stock) || 0),
      status: Number(draft.stock) > 0 ? draft.status : 'out-of-stock',
      popular: Math.max(0, Number(draft.popular) || 0),
      includes: typeof draft.includes === 'string'
        ? draft.includes.split(',').map((item) => item.trim()).filter(Boolean)
        : draft.includes,
      features: typeof draft.features === 'string'
        ? draft.features.split(',').map((item) => item.trim()).filter(Boolean)
        : draft.features,
    }

    if (mode === 'add') {
      if (products.some((product) => product.slug === nextSlug)) {
        setNotice('A product with this slug already exists.')
        notifyError('Product save failed', 'A product with this slug already exists.')
        return
      }

      setProducts([nextProduct, ...products])
      setActiveSlug(nextSlug)
      setMode('edit')
      setNotice(`${nextProduct.name} has been added.`)
      notifySuccess('Product added', `${nextProduct.name} is now available in the admin catalog.`)
      return
    }

    setProducts(products.map((product) => (product.slug === activeSlug ? nextProduct : product)))
    setActiveSlug(nextSlug)
    setNotice(`${nextProduct.name} has been saved.`)
    notifySuccess('Product saved', `${nextProduct.name} changes are now reflected in the storefront.`)
  }

  const uploadProductImage = async (file) => {
    try {
      const result = await processImageUpload(file, 'product')
      setDraft({ ...draft, imageUrl: result.dataUrl, imageFit: 'cover', imagePosition: 'center' })
      notifySuccess('Product image ready', result.message)
    } catch (error) {
      notifyError('Product image failed', getActionErrorMessage(error, 'The product image could not be uploaded.'))
    }
  }

  const deleteProduct = (slug) => {
    const nextProducts = products.filter((product) => product.slug !== slug)
    setProducts(nextProducts)
    setActiveSlug(nextProducts[0]?.slug ?? '')
    setNotice('Product removed from the local catalog.')
    notifySuccess('Product removed', 'The product has been removed from this local catalog.')
  }

  const resetCatalog = () => {
    resetStoredProducts()
    setProducts(defaultProducts)
    setActiveSlug(defaultProducts[0]?.slug ?? '')
    setNotice('Catalog reset to the built in product list.')
    notifySuccess('Catalog reset', 'The storefront product list has been restored.')
  }

  const startPromoEdit = (promo) => {
    setPromoMode('edit')
    setActivePromoCode(promo.code)
    setPromoDraft({ ...promo })
    setNotice(`Editing promo ${promo.code}.`)
  }

  const startPromoAdd = () => {
    setPromoMode('add')
    setActivePromoCode('')
    setPromoDraft(emptyPromo)
    setNotice('Add a new promo code.')
  }

  const savePromo = (event) => {
    event.preventDefault()

    const nextPromo = normalizePromo({
      ...promoDraft,
      code: normalizePromoCode(promoDraft.code),
    })

    if (!nextPromo.code) {
      setNotice('Add a promo code before saving.')
      notifyError('Promo save failed', 'Add a promo code before saving.')
      return
    }

    if (promoMode === 'add') {
      if (promos.some((promo) => promo.code === nextPromo.code)) {
        setNotice('A promo with this code already exists.')
        notifyError('Promo save failed', 'A promo with this code already exists.')
        return
      }

      setPromos([nextPromo, ...promos])
      setActivePromoCode(nextPromo.code)
      setPromoMode('edit')
      setNotice(`${nextPromo.code} has been added.`)
      notifySuccess('Promo added', `${nextPromo.code} can now be used at cart checkout.`)
      return
    }

    setPromos(promos.map((promo) => (promo.code === activePromoCode ? nextPromo : promo)))
    setActivePromoCode(nextPromo.code)
    setNotice(`${nextPromo.code} has been saved.`)
    notifySuccess('Promo saved', `${nextPromo.code} changes are now active.`)
  }

  const updatePromo = (code, updates) => {
    setPromos(promos.map((promo) => (promo.code === code ? normalizePromo({ ...promo, ...updates }) : promo)))
  }

  const deletePromo = (code) => {
    const nextPromos = promos.filter((promo) => promo.code !== code)
    setPromos(nextPromos)
    setPromoDraft(nextPromos[0] ?? emptyPromo)
    setActivePromoCode(nextPromos[0]?.code ?? '')
    setNotice(`${code} has been removed.`)
    notifySuccess('Promo removed', `${code} has been removed from active promo management.`)
  }

  const resetPromos = () => {
    resetStoredPromos()
    const nextPromos = Object.values(defaultPromoCodes).map(normalizePromo)
    setPromos(nextPromos)
    setPromoDraft(nextPromos[0] ?? emptyPromo)
    setActivePromoCode(nextPromos[0]?.code ?? '')
    setPromoMode('edit')
    setNotice('Promo codes reset to the built in list.')
    notifySuccess('Promos reset', 'Promo codes have been restored to the built in list.')
  }

  const setOrderStatus = (orderId, status) => {
    try {
      updateStoredOrder(orderId, { status })
      setOrders(readStoredOrders())
      setNotice(`${orderId} moved to ${status}.`)
      notifySuccess('Order updated', `${orderId} is now ${status}. The customer order view will reflect this status.`)
    } catch (error) {
      const message = getActionErrorMessage(error, 'Order status could not be updated.')
      setNotice(message)
      notifyError('Order update failed', message)
    }
  }

  const setPointStatus = (transaction, status) => {
    try {
      const shouldCredit = status === 'Payment Confirmed' && !transaction.credited
      if (shouldCredit) {
        addPointsBalance(transaction.points)
      }

      updatePointsTransaction(transaction.id, {
        status,
        credited: transaction.credited || shouldCredit,
      })
      setPointTransactions(readPointsTransactions())
      setNotice(`${transaction.id} moved to ${status}.`)
      notifySuccess('Points request updated', `${transaction.id} is now ${status}.`)
    } catch (error) {
      const message = getActionErrorMessage(error, 'Points request could not be updated.')
      setNotice(message)
      notifyError('Points update failed', message)
    }
  }

  useEffect(() => {
    const refreshOrders = () => {
      setOrders(readStoredOrders())
      setPointTransactions(readPointsTransactions())
    }

    window.addEventListener('storage', refreshOrders)
    window.addEventListener('subly-orders-updated', refreshOrders)
    window.addEventListener('subly-points-updated', refreshOrders)

    return () => {
      window.removeEventListener('storage', refreshOrders)
      window.removeEventListener('subly-orders-updated', refreshOrders)
      window.removeEventListener('subly-points-updated', refreshOrders)
    }
  }, [])

  if (!isUnlocked) {
    return (
      <div className="admin-page admin-page--locked">
        <div className="shop-ambient" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <form className="admin-lock-card" onSubmit={unlockAdmin}>
          <a className="admin-lock-brand" href="/">Subly Admin</a>
          <span className="material-symbols-rounded">admin_panel_settings</span>
          <p>Owner access</p>
          <h1>Manage the store quietly.</h1>
          <label>
            Admin passcode
            <input
              type="password"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              placeholder="Enter owner passcode"
              autoFocus
            />
          </label>
          <button type="submit">Unlock Admin</button>
          {notice ? <small>{notice}</small> : null}
          <a href="/shop">Back to shop</a>
        </form>
      </div>
    )
  }

  return (
    <div className="admin-page">
      <div className="shop-ambient" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <aside className="admin-sidebar">
        <a className="admin-logo" href="/">Subly</a>
        <nav aria-label="Admin navigation">
          <a href="#overview"><span className="material-symbols-rounded">dashboard</span> Overview</a>
          <a href="#products"><span className="material-symbols-rounded">inventory_2</span> Products</a>
          <a href="#promos"><span className="material-symbols-rounded">confirmation_number</span> Promos</a>
          <a href="#editor"><span className="material-symbols-rounded">edit_square</span> Editor</a>
          <a href="#orders"><span className="material-symbols-rounded">receipt_long</span> Orders</a>
          <a href="#points"><span className="material-symbols-rounded">stars</span> Points</a>
        </nav>
        <a className="admin-shop-link" href="/shop">
          <span className="material-symbols-rounded">storefront</span>
          View shop
        </a>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p>Owner dashboard</p>
            <h1>Product control room</h1>
          </div>
          <div className="admin-top-actions">
            <CurrencySelector currency={currency} onCurrencyChange={setCurrency} />
            <button type="button" onClick={startAdd}>
              <span className="material-symbols-rounded">add</span>
              Add product
            </button>
          </div>
        </header>

        {notice ? <div className="admin-notice">{notice}</div> : null}

        <section id="overview" className="admin-stats-grid">
          <article>
            <span className="material-symbols-rounded">inventory</span>
            <p>Total products</p>
            <strong>{products.length}</strong>
          </article>
          <article>
            <span className="material-symbols-rounded">visibility</span>
            <p>Active products</p>
            <strong>{activeCount}</strong>
          </article>
          <article>
            <span className="material-symbols-rounded">warning</span>
            <p>Low slots</p>
            <strong>{lowSlotCount}</strong>
          </article>
          <article>
            <span className="material-symbols-rounded">payments</span>
            <p>Slot value</p>
            <strong>{formatPrice(catalogValue)}</strong>
          </article>
          <article>
            <span className="material-symbols-rounded">confirmation_number</span>
            <p>Active promos</p>
            <strong>{activePromoCount}</strong>
          </article>
        </section>

        <section className="admin-layout">
          <div id="products" className="admin-panel admin-products-panel">
            <div className="admin-panel-head">
              <div>
                <p>Catalog</p>
                <h2>Products and slots</h2>
              </div>
              <button type="button" onClick={resetCatalog}>Reset catalog</button>
            </div>

            <div className="admin-category-strip">
              {categoryCounts.map((item) => (
                <span key={item.category}>{item.category} <strong>{item.count}</strong></span>
              ))}
            </div>

            <div className="admin-product-table">
              {products.map((product) => (
                <article className={activeSlug === product.slug ? 'is-active' : ''} key={product.slug}>
                  <button type="button" onClick={() => startEdit(product)}>
                    <AppLogo name={product.name} label={product.imageLabel} type={product.visual} className="admin-product-logo" />
                    <div>
                      <strong>{product.name}</strong>
                      <small>{product.category} · {getAvailabilityLabel(product)}</small>
                    </div>
                  </button>
                  <span>{formatPrice(product.price)}</span>
                  <div className="admin-slot-controls">
                    <button type="button" onClick={() => updateProduct(product.slug, { stock: Math.max(0, product.stock - 1) })}>
                      <span className="material-symbols-rounded">remove</span>
                    </button>
                    <strong>{product.stock}</strong>
                    <button type="button" onClick={() => updateProduct(product.slug, { stock: product.stock + 1 })}>
                      <span className="material-symbols-rounded">add</span>
                    </button>
                  </div>
                  <button type="button" onClick={() => updateProduct(product.slug, { active: !product.active })}>
                    {product.active ? 'Active' : 'Hidden'}
                  </button>
                </article>
              ))}
            </div>
          </div>

          <form id="editor" className="admin-panel admin-editor" onSubmit={saveDraft}>
            <div className="admin-panel-head">
              <div>
                <p>{mode === 'add' ? 'New tool' : 'Selected tool'}</p>
                <h2>{mode === 'add' ? 'Add product' : activeProduct?.name ?? 'Edit product'}</h2>
              </div>
              {mode === 'edit' && activeProduct ? (
                <button type="button" onClick={() => deleteProduct(activeProduct.slug)}>Delete</button>
              ) : null}
            </div>

            <label>
              Product name
              <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} placeholder="Canva Pro" />
            </label>
            <label>
              Slug
              <input value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} placeholder="canva-pro" />
            </label>
            <label>
              Description
              <textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} placeholder="Short sales description" />
            </label>

            <div className="admin-form-grid">
              <label>
                Category
                <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              <label>
                Visual
                <select value={draft.visual} onChange={(event) => setDraft({ ...draft, visual: event.target.value })}>
                  {visuals.map((visual) => <option key={visual}>{visual}</option>)}
                </select>
              </label>
              <label>
                Availability
                <select value={draft.availabilityType} onChange={(event) => setDraft({ ...draft, availabilityType: event.target.value })}>
                  {availabilityTypes.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                </select>
              </label>
              <label>
                Slots
                <input type="number" min="0" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value })} />
              </label>
              <label>
                Badge
                <input value={draft.badge} onChange={(event) => setDraft({ ...draft, badge: event.target.value })} placeholder="Popular" />
              </label>
              <label>
                Duration
                <input value={draft.duration} onChange={(event) => setDraft({ ...draft, duration: event.target.value })} placeholder="30 Days" />
              </label>
              <label>
                Price in NGN
                <input type="number" min="0" step="100" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} />
              </label>
              <label>
                Original price in NGN
                <input type="number" min="0" step="100" value={draft.oldPrice} onChange={(event) => setDraft({ ...draft, oldPrice: event.target.value })} />
              </label>
              <label>
                Popular score
                <input type="number" min="0" max="100" value={draft.popular} onChange={(event) => setDraft({ ...draft, popular: event.target.value })} />
              </label>
              <label>
                Delivery
                <input value={draft.delivery} onChange={(event) => setDraft({ ...draft, delivery: event.target.value })} />
              </label>
              <label>
                Image label
                <input value={draft.imageLabel} onChange={(event) => setDraft({ ...draft, imageLabel: event.target.value })} />
              </label>
            </div>

            <div className="admin-image-uploader">
              <div className="admin-image-preview">
                {draft.imageUrl ? (
                  <img src={draft.imageUrl} alt="" style={{ objectFit: draft.imageFit, objectPosition: draft.imagePosition }} />
                ) : (
                  <AppLogo name={draft.name} label={draft.imageLabel} type={draft.visual} className="admin-product-logo" />
                )}
              </div>
              <div>
                <p>Product card image</p>
                <h3>{draft.imageUrl ? 'Custom image active' : 'Using generated visual'}</h3>
                <div className="admin-image-actions">
                  <label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => uploadProductImage(event.target.files?.[0])}
                    />
                    <span className="material-symbols-rounded">upload</span>
                    Upload image
                  </label>
                  {draft.imageUrl ? (
                    <button type="button" onClick={() => setDraft({ ...draft, imageUrl: '' })}>Remove image</button>
                  ) : null}
                </div>
              </div>
            </div>
            {draft.imageUrl ? (
              <div className="admin-form-grid">
                <label>
                  Image fit
                  <select value={draft.imageFit} onChange={(event) => setDraft({ ...draft, imageFit: event.target.value })}>
                    <option value="cover">Fill card</option>
                    <option value="contain">Show full image</option>
                  </select>
                </label>
                <label>
                  Image focus
                  <select value={draft.imagePosition} onChange={(event) => setDraft({ ...draft, imagePosition: event.target.value })}>
                    <option value="center">Center</option>
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </label>
              </div>
            ) : null}

            <label>
              Features
              <textarea value={draft.features} onChange={(event) => setDraft({ ...draft, features: event.target.value })} placeholder="Premium Access, Fast Delivery, Support" />
            </label>

            <label>
              Includes
              <textarea value={draft.includes} onChange={(event) => setDraft({ ...draft, includes: event.target.value })} placeholder="Access slot, Setup help, Delivery support" />
            </label>

            <div className="admin-toggle-row">
              <label>
                <input type="checkbox" checked={draft.featured} onChange={(event) => setDraft({ ...draft, featured: event.target.checked })} />
                Featured deal
              </label>
              <label>
                <input type="checkbox" checked={draft.bestValue} onChange={(event) => setDraft({ ...draft, bestValue: event.target.checked })} />
                Best value
              </label>
              <label>
                <input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />
                Visible in shop
              </label>
            </div>

            <button className="admin-save-btn" type="submit">
              <span className="material-symbols-rounded">save</span>
              Save product
            </button>
          </form>
        </section>

        <section id="promos" className="admin-panel admin-promos">
          <div className="admin-panel-head">
            <div>
              <p>Campaigns</p>
              <h2>Promo codes</h2>
            </div>
            <div className="admin-panel-actions">
              <button type="button" onClick={startPromoAdd}>Add promo</button>
              <button type="button" onClick={resetPromos}>Reset promos</button>
            </div>
          </div>

          <div className="admin-promo-layout">
            <div className="admin-promo-table">
              {promos.map((promo) => (
                <article className={promo.active ? 'is-active' : ''} key={promo.code}>
                  <button type="button" onClick={() => startPromoEdit(promo)}>
                    <span className="material-symbols-rounded">confirmation_number</span>
                    <div>
                      <strong>{promo.code}</strong>
                      <small>{promo.label}</small>
                    </div>
                  </button>
                  <span>{promo.type === 'percent' ? `${Math.round(promo.value * 100)}%` : formatPrice(promo.value)}</span>
                  <span>Min {formatPrice(promo.minSubtotal)}</span>
                  <button type="button" onClick={() => updatePromo(promo.code, { active: !promo.active })}>
                    {promo.active ? 'Active' : 'Paused'}
                  </button>
                </article>
              ))}
            </div>

            <form className="admin-promo-editor" onSubmit={savePromo}>
              <div className="admin-panel-head">
                <div>
                  <p>{promoMode === 'add' ? 'New promo' : 'Selected promo'}</p>
                  <h2>{promoMode === 'add' ? 'Create code' : promoDraft.code || 'Edit code'}</h2>
                </div>
                {promoMode === 'edit' && promoDraft.code ? (
                  <button type="button" onClick={() => deletePromo(promoDraft.code)}>Delete</button>
                ) : null}
              </div>

              <div className="admin-form-grid">
                <label>
                  Code
                  <input
                    value={promoDraft.code}
                    onChange={(event) => setPromoDraft({ ...promoDraft, code: normalizePromoCode(event.target.value) })}
                    placeholder="WEEKEND10"
                  />
                </label>
                <label>
                  Label
                  <input
                    value={promoDraft.label}
                    onChange={(event) => setPromoDraft({ ...promoDraft, label: event.target.value })}
                    placeholder="Weekend deal"
                  />
                </label>
                <label>
                  Type
                  <select value={promoDraft.type} onChange={(event) => setPromoDraft({ ...promoDraft, type: event.target.value })}>
                    <option value="percent">Percent</option>
                    <option value="fixed">Fixed amount</option>
                  </select>
                </label>
                <label>
                  {promoDraft.type === 'percent' ? 'Percent value' : 'Discount amount'}
                  <input
                    type="number"
                    min="0"
                    step={promoDraft.type === 'percent' ? '1' : '100'}
                    value={promoDraft.type === 'percent' ? Number(promoDraft.value) * 100 : promoDraft.value}
                    onChange={(event) => setPromoDraft({
                      ...promoDraft,
                      value: promoDraft.type === 'percent' ? Number(event.target.value) / 100 : event.target.value,
                    })}
                  />
                </label>
                <label>
                  Max discount
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={promoDraft.maxDiscount}
                    onChange={(event) => setPromoDraft({ ...promoDraft, maxDiscount: event.target.value })}
                  />
                </label>
                <label>
                  Minimum order
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={promoDraft.minSubtotal}
                    onChange={(event) => setPromoDraft({ ...promoDraft, minSubtotal: event.target.value })}
                  />
                </label>
              </div>

              <div className="admin-toggle-row">
                <label>
                  <input
                    type="checkbox"
                    checked={promoDraft.active}
                    onChange={(event) => setPromoDraft({ ...promoDraft, active: event.target.checked })}
                  />
                  Active promo
                </label>
              </div>

              <button className="admin-save-btn" type="submit">
                <span className="material-symbols-rounded">save</span>
                Save promo
              </button>
            </form>
          </div>
        </section>

        <section id="points" className="admin-panel admin-orders">
          <div className="admin-panel-head">
            <div>
              <p>Subly Points</p>
              <h2>Wallet funding review</h2>
            </div>
            <span>{pointTransactions.length} requests</span>
          </div>
          {pointTransactions.length > 0 ? (
            <div className="admin-order-list">
              {pointTransactions.map((transaction) => (
                <article key={transaction.id}>
                  <div>
                    <span className="admin-order-status">{transaction.status}</span>
                    <h3>{transaction.id}</h3>
                    <p>{transaction.points} Subly Points for {transaction.usdAmount} USD</p>
                    <small>{transaction.method}{transaction.proofName ? `, proof: ${transaction.proofName}` : ''}</small>
                  </div>
                  <strong>{transaction.points} pts</strong>
                  <div className="admin-order-actions">
                    {['Payment Review', 'Payment Confirmed', 'Refunded'].map((status) => (
                      <button
                        className={transaction.status === status ? 'is-active' : ''}
                        key={status}
                        type="button"
                        onClick={() => setPointStatus(transaction, status)}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="admin-order-empty">
              <span className="material-symbols-rounded">stars</span>
              <div>
                <h3>No Subly Points purchase requests yet.</h3>
                <p>Wallet deposits by bank transfer or USDT will appear here for owner confirmation.</p>
              </div>
            </div>
          )}
        </section>

        <section id="orders" className="admin-panel admin-orders">
          <div className="admin-panel-head">
            <div>
              <p>Orders</p>
              <h2>Payment review desk</h2>
            </div>
            <span>{orders.length} local orders</span>
          </div>
          {orders.length > 0 ? (
            <div className="admin-order-list">
              {orders.map((order) => (
                <article key={order.id}>
                  <div>
                    <span className="admin-order-status">{order.status}</span>
                    <h3>{order.id}</h3>
                    <p>{order.items?.map((item) => `${item.name} x${item.quantity}`).join(', ')}</p>
                    <small>
                      {order.paymentMethod || 'Checkout'}{order.receiptName ? `, receipt: ${order.receiptName}` : ''}
                    </small>
                  </div>
                  <strong>{formatPrice(order.total || 0)}</strong>
                  <div className="admin-order-actions">
                    {orderStatuses.map((status) => (
                      <button
                        className={order.status === status ? 'is-active' : ''}
                        key={status}
                        type="button"
                        onClick={() => setOrderStatus(order.id, status)}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="admin-order-empty">
              <span className="material-symbols-rounded">receipt_long</span>
              <div>
                <h3>No local orders yet.</h3>
                <p>Bank transfer and Subly Points orders will appear here for review in this browser. In production, Supabase will make this shared and secure.</p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default AdminDashboard
