import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import AppLogo from './components/AppLogo.jsx'
import SublyLogo from './components/SublyLogo.jsx'
import { useCurrency } from './currency.js'
import { getSavingsPercent, useProducts } from './productData.js'
import { buildWhatsappLink, whatsappGroupLink } from './whatsapp.js'

const Hero3DScene = lazy(() => import('./Hero3DScene.jsx'))

class HeroSceneBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('Hero scene chunk failed:', error)
  }

  render() {
    if (this.state.failed) return <div className="home-three-fallback" aria-hidden="true"><div><span>S</span></div><i /><i /><i /></div>
    return this.props.children
  }
}

const trustStats = [
  ['bolt', 'Instant', 'Delivery'],
  ['shield_lock', 'Secure', 'Payments'],
  ['lock', 'Escrow', 'Protection'],
  ['headset_mic', '24/7', 'Support'],
]

const heroMetrics = [
  ['bolt', '5,000+', 'Active Users'],
  ['extension', '1,000+', 'Digital Tools'],
  ['check_circle', '99.5%', 'Success Rate'],
  ['support_agent', '24/7', 'Active Support'],
]

const homeCategories = [
  ['smart_toy', 'AI Tools', '1,200+ Tools', 'ai'],
  ['draw', 'Design Tools', '980+ Tools', 'design'],
  ['code_blocks', 'Developer Tools', '1,100+ Tools', 'developer'],
  ['task_alt', 'Productivity', '760+ Tools', 'productivity'],
  ['school', 'Student Essentials', '650+ Tools', 'student'],
  ['campaign', 'Marketing Tools', '820+ Tools', 'marketing'],
  ['shield', 'IT & Security', '540+ Tools', 'security'],
]

const whyCards = [
  ['account_balance_wallet', 'Affordable Pricing', 'Get premium tools at a fraction of the original price.'],
  ['rocket_launch', 'Instant Delivery', 'Products delivered instantly after payment.'],
  ['lock', 'Escrow Protection', 'Your money is safe with our secure escrow system.'],
  ['support_agent', 'Active Support', 'Real human support whenever you need help.'],
]

const testimonials = [
  ['Alex R.', 'Student', 'Subly makes premium tools so affordable for students like me. Delivery is always instant.'],
  ['David M.', 'Developer', "Best platform I've used so far. Great prices, trusted and super reliable."],
  ['Sarah J.', 'Designer', 'I saved so much money on tools I use daily. Highly recommended.'],
  ['Michael T.', 'Marketer', 'The support team is always active and helpful. Love the experience.'],
  ['Precious A.', 'Entrepreneur', 'Secure payment and escrow protection gives me peace of mind.'],
]

const footerGroups = [
  ['Quick Links', ['Home', 'Tools', 'Products', 'Courses', 'Resources', 'Deals']],
  ['Company', ['About Us', 'How It Works', 'FAQs', 'Contact']],
  ['Legal', ['Privacy Policy', 'Terms of Service', 'Refund Policy']],
  ['Help', ['Support Center', 'Track Order', 'Escrow & Refunds']],
]

const whatsappContactLink = buildWhatsappLink('Hello Subly, I want to ask about premium digital tools.')
const whatsappLink = whatsappGroupLink

const getHomeProductRating = (product) => {
  const popularity = Math.min(100, Math.max(0, Number(product.popular) || 0))
  const rating = (4.5 + popularity / 250).toFixed(1)
  const reviews = Math.max(1.1, popularity / 38).toFixed(1)

  return `${rating} (${reviews}k)`
}

const HeroSection = () => {
  const pageRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [products] = useProducts()
  const { formatPrice } = useCurrency()

  const popularTools = useMemo(
    () =>
      products
        .filter((product) => product.active && product.status !== 'out-of-stock' && product.stock > 0)
        .sort((a, b) => b.popular - a.popular)
        .slice(0, 6),
    [products],
  )

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.14, rootMargin: '0px 0px -8% 0px' },
    )

    document.querySelectorAll('[data-reveal]').forEach((target) => observer.observe(target))

    return () => observer.disconnect()
  }, [])

  return (
    <div ref={pageRef} className="home-page">
      <nav className="home-nav" data-reveal="navbar">
        <a href="/" aria-label="Subly home">
          <SublyLogo variant="glowDark" />
        </a>
        <div className="home-nav-links">
          <a className="is-active" href="/">Home</a>
          <a href="/shop">
            Tools
            <span className="material-symbols-rounded">expand_more</span>
          </a>
          <a href="/shop#catalog">
            Products
            <span className="material-symbols-rounded">expand_more</span>
          </a>
          <a href="/shop#categories">Courses</a>
          <a href={whatsappLink} target="_blank" rel="noreferrer">
            Resources
            <span className="material-symbols-rounded">expand_more</span>
          </a>
          <a href="/shop#deals">Deals</a>
        </div>
        <div className="home-nav-actions">
          <a href="/shop" aria-label="Search">
            <span className="material-symbols-rounded">search</span>
          </a>
          <a href="/login">Log in</a>
          <a href="/signup">Sign up</a>
          <button type="button" className="home-menu-button" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle menu">
            <span />
            <span />
          </button>
        </div>
      </nav>

      <div className={`home-mobile-menu ${menuOpen ? 'is-open' : ''}`}>
        <a href="/shop" onClick={() => setMenuOpen(false)}>Browse Tools</a>
        <a href="/shop#catalog" onClick={() => setMenuOpen(false)}>New Arrivals</a>
        <a href="/shop#deals" onClick={() => setMenuOpen(false)}>Deals</a>
        <a href="/login" onClick={() => setMenuOpen(false)}>Log in</a>
        <a href="/signup" onClick={() => setMenuOpen(false)}>Sign up</a>
      </div>

      <main>
        <section className="home-hero">
          <div className="home-hero-copy" data-reveal="hero-copy">
            <span className="home-eyebrow">
              #1 Digital Access & Growth Platform
              <i />
            </span>
            <h1>
              <span className="home-title-main">Premium Digital Tools.</span>
              <span className="home-title-accent">Affordable For Everyone.</span>
            </h1>
            <p>
              Access premium subscriptions, digital products, courses, resources and tools at the best prices.
            </p>
            <div className="home-hero-actions">
              <a className="home-primary-btn" href="/shop">
                Explore Tools
                <span className="material-symbols-rounded">arrow_forward</span>
              </a>
              <a className="home-secondary-btn" href="/#policies">
                How It Works
                <span className="material-symbols-rounded">play_arrow</span>
              </a>
            </div>
            <div className="home-trust-strip">
              {trustStats.map(([icon, title, label]) => (
                <article key={label}>
                  <span className="material-symbols-rounded">{icon}</span>
                  <strong>{title}</strong>
                  <small>{label}</small>
                </article>
              ))}
            </div>
          </div>

          <div className="home-hero-visual" data-reveal="hero-scene" data-delay="1" aria-hidden="true">
            <HeroSceneBoundary>
              <Suspense fallback={<div className="home-three-loading" />}>
                <Hero3DScene />
              </Suspense>
            </HeroSceneBoundary>
          </div>

          <div className="home-hero-metrics" data-reveal data-delay="2">
            {heroMetrics.map(([icon, value, label]) => (
              <article key={label}>
                <span className="material-symbols-rounded">{icon}</span>
                <div>
                  <strong>{value}</strong>
                  <small>{label}</small>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="home-market-section" data-reveal>
          <div className="home-market-head">
            <h2>Browse Categories</h2>
            <a href="/shop#categories">
              View all categories
              <span className="material-symbols-rounded">arrow_forward</span>
            </a>
          </div>

          <div className="home-category-row" data-reveal="stagger">
            {homeCategories.map(([icon, title, count, tone]) => (
              <a className="home-category-card" href="/shop#categories" key={title}>
                <span className={`home-category-icon home-category-icon--${tone}`}>
                  <span className="material-symbols-rounded">{icon}</span>
                </span>
                <strong>{title}</strong>
                <small>{count}</small>
              </a>
            ))}
          </div>

          <div className="home-market-head home-market-head--products">
            <h2>Popular Tools This Week</h2>
            <a href="/shop#deals">
              View all deals
              <span className="material-symbols-rounded">arrow_forward</span>
            </a>
          </div>

          <div className="home-popular-row" data-reveal="stagger">
            {popularTools.map((product) => {
              const savings = getSavingsPercent(product)
              const badge = savings > 0 ? `${savings}% OFF` : product.badge

              return (
                <article className="home-popular-card" key={product.slug}>
                  <span className="home-product-badge">{badge}</span>
                  <div className={`home-popular-logo home-popular-logo--${product.visual}`}>
                    <AppLogo name={product.name} label={product.imageLabel} type={product.visual} />
                  </div>
                  <h3>{product.name}</h3>
                  <p>{product.category}</p>
                  <div className="home-popular-meta">
                    <span className="material-symbols-rounded">verified</span>
                    <span className="material-symbols-rounded">public</span>
                    <i />
                    <span className="material-symbols-rounded">star</span>
                    <small>{getHomeProductRating(product)}</small>
                  </div>
                  <div className="home-popular-price">
                    <strong>{formatPrice(product.price)}</strong>
                    <small>{product.duration}</small>
                    {product.oldPrice > 0 ? <del>{formatPrice(product.oldPrice)}</del> : null}
                  </div>
                  <p className="home-delivery-line">
                    <span className="material-symbols-rounded">bolt</span>
                    {product.delivery ?? 'Instant Delivery'}
                  </p>
                  <a href={`/product/${product.slug}`}>Get It Now</a>
                </article>
              )
            })}
          </div>
        </section>

        <section className="home-section" data-reveal>
          <div className="home-section-head">
            <div>
              <p>Why Choose Subly?</p>
              <h2>Built for safer digital access</h2>
            </div>
          </div>
          <div className="home-why-grid" data-reveal="stagger">
            {whyCards.map(([icon, title, copy]) => (
              <article key={title}>
                <span className="material-symbols-rounded">{icon}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="home-section" data-reveal>
          <div className="home-section-head">
            <div>
              <p>Loved by Our Community</p>
              <h2>Real stories from Subly users</h2>
            </div>
            <a href="/shop#reviews">
              View all reviews
              <span className="material-symbols-rounded">arrow_forward</span>
            </a>
          </div>
          <div className="home-testimonial-row" data-reveal="stagger">
            {testimonials.map(([name, role, quote]) => (
              <article key={name}>
                <div className="home-stars" aria-label="5 star rating">
                  <span className="material-symbols-rounded">star</span>
                  <span className="material-symbols-rounded">star</span>
                  <span className="material-symbols-rounded">star</span>
                  <span className="material-symbols-rounded">star</span>
                  <span className="material-symbols-rounded">star</span>
                </div>
                <p>{quote}</p>
                <div>
                  <span className="home-review-avatar">{name.slice(0, 1)}</span>
                  <strong>{name}</strong>
                  <small>{role}</small>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="home-newsletter" data-reveal>
          <div>
            <span className="material-symbols-rounded">mail</span>
            <div>
              <h2>Stay Ahead of the Digital Curve</h2>
              <p>Get new tools, discounts, and exclusive offers delivered to your inbox.</p>
            </div>
          </div>
          <form>
            <input type="email" placeholder="Enter your email" aria-label="Email address" />
            <button type="submit">Subscribe</button>
          </form>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-footer-brand">
          <SublyLogo variant="dark" />
          <p>Your go-to platform for premium digital tools, resources, courses and more.</p>
          <div className="home-social-row" aria-label="Social links">
            <a href={whatsappContactLink} target="_blank" rel="noreferrer" aria-label="X Twitter">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14.3 10.2 22.2 1h-1.9l-6.8 7.9L8 1H1.7l8.3 12-8.3 9.7h1.9l7.2-8.4 5.8 8.4h6.2l-8.5-12.5Zm-2.6 3-0.8-1.2L4.2 2.4h2.9l5.4 7.8 0.8 1.2 7 10h-2.9l-5.7-8.2Z" />
              </svg>
            </a>
            <a href={whatsappContactLink} target="_blank" rel="noreferrer" aria-label="Telegram">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21.8 4.2c0.3-1.2-0.8-1.7-1.7-1.3L2.6 9.7c-1.2 0.5-1.2 1.2-0.2 1.5l4.5 1.4 10.4-6.6c0.5-0.3 0.9-0.1 0.6 0.2l-8.4 7.6-0.3 4.5c0.5 0 0.8-0.2 1.1-0.5l2.6-2.5 4.5 3.3c0.8 0.5 1.4 0.3 1.6-0.8l3.2-13.6Z" />
              </svg>
            </a>
            <a href={whatsappContactLink} target="_blank" rel="noreferrer" aria-label="GitHub">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 1.8a10.2 10.2 0 0 0-3.2 19.9c0.5 0.1 0.7-0.2 0.7-0.5v-1.8c-2.8 0.6-3.4-1.2-3.4-1.2-0.5-1.1-1.1-1.4-1.1-1.4-0.9-0.6 0.1-0.6 0.1-0.6 1 0.1 1.5 1 1.5 1 0.9 1.5 2.3 1.1 2.9 0.8 0.1-0.6 0.4-1.1 0.6-1.3-2.2-0.3-4.6-1.1-4.6-5 0-1.1 0.4-2 1-2.8-0.1-0.3-0.4-1.3 0.1-2.7 0 0 0.8-0.3 2.8 1 0.8-0.2 1.7-0.3 2.6-0.3s1.8 0.1 2.6 0.3c2-1.3 2.8-1 2.8-1 0.5 1.4 0.2 2.4 0.1 2.7 0.6 0.8 1 1.7 1 2.8 0 3.9-2.4 4.7-4.6 5 0.4 0.3 0.7 0.9 0.7 1.8v2.7c0 0.3 0.2 0.6 0.7 0.5A10.2 10.2 0 0 0 12 1.8Z" />
              </svg>
            </a>
            <a href={whatsappContactLink} target="_blank" rel="noreferrer" aria-label="YouTube">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21.6 7.2s-0.2-1.5-0.8-2.1c-0.8-0.8-1.7-0.8-2.1-0.9C15.8 4 12 4 12 4s-3.8 0-6.7 0.2c-0.4 0.1-1.3 0.1-2.1 0.9-0.6 0.6-0.8 2.1-0.8 2.1S2.2 9 2.2 10.8v1.7c0 1.8 0.2 3.6 0.2 3.6s0.2 1.5 0.8 2.1c0.8 0.8 1.9 0.8 2.4 0.9 1.7 0.2 6.4 0.2 6.4 0.2s3.8 0 6.7-0.2c0.4-0.1 1.3-0.1 2.1-0.9 0.6-0.6 0.8-2.1 0.8-2.1s0.2-1.8 0.2-3.6v-1.7c0-1.8-0.2-3.6-0.2-3.6ZM10.1 14.5V8.3l5.9 3.1-5.9 3.1Z" />
              </svg>
            </a>
          </div>
        </div>
        {footerGroups.map(([title, links]) => (
          <nav key={title}>
            <strong>{title}</strong>
            {links.map((link) => (
              <a key={link} href={link.includes('Privacy') ? '/privacy-policy' : link.includes('Terms') ? '/terms-of-service' : '/shop'}>
                {link}
              </a>
            ))}
          </nav>
        ))}
        <div className="home-footer-bottom">
          <span>© 2025 Subly. All rights reserved.</span>
          <span>Built with <i>♥</i> for creators, learners & builders.</span>
        </div>
      </footer>
    </div>
  )
}

export default HeroSection
