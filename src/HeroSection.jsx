import { useEffect, useRef, useState } from 'react'
import SublyLogo from './components/SublyLogo.jsx'

const audience = [
  'Designers',
  'Freelancers',
  'Content creators',
  'Students',
  'Remote workers',
  'Small businesses',
]

const categories = [
  {
    title: 'AI Tools',
    icon: 'smart_toy',
    items: ['ChatGPT Plus', 'Claude Pro', 'Midjourney', 'CapCut Pro', 'Runway ML', 'And more'],
  },
  {
    title: 'Design Tools',
    icon: 'palette',
    items: ['Canva Pro', 'Canva Teams', 'Adobe Creative Cloud', 'Figma Pro', 'Envato Elements'],
  },
  {
    title: 'VPN & Security',
    icon: 'shield_lock',
    items: ['NordVPN', 'Surfshark', 'ExpressVPN', 'Proton VPN'],
  },
  {
    title: 'Content Creation',
    icon: 'movie',
    items: ['CapCut Pro', 'InVideo', 'Storyblocks', 'Epidemic Sound'],
  },
  {
    title: 'Business & Productivity',
    icon: 'work',
    items: ['Notion Pro', 'Grammarly Premium', 'Zoom Pro', 'Microsoft 365', 'Google Workspace'],
  },
]

const steps = [
  'Choose your tool',
  'Message us on WhatsApp',
  'Make payment',
  'Receive access within delivery time',
]

const benefits = [
  'Affordable pricing',
  'Verified access',
  'Clear refund policy',
  'Fast response',
  'Support available',
]

const whatsappLink = 'https://wa.me/message/WYN2T2XDID7IM1'
const policyDocument = '/policies/subly-access-refund-policy.docx'

const HeroSection = () => {
  const pageRef = useRef(null)
  const headingRef = useRef(null)
  const [menuOpen, setMenuOpen] = useState(false)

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
      {
        threshold: 0.15,
        rootMargin: '0px 0px -10% 0px',
      },
    )

    const revealTargets = document.querySelectorAll('[data-reveal]')
    revealTargets.forEach((target) => observer.observe(target))

    const page = pageRef.current
    const heading = headingRef.current

    const handlePointerMove = (event) => {
      if (!page) return

      const { innerWidth, innerHeight } = window
      const x = event.clientX / innerWidth
      const y = event.clientY / innerHeight

      page.style.setProperty('--mx', `${(x * 100).toFixed(2)}%`)
      page.style.setProperty('--my', `${(y * 100).toFixed(2)}%`)
      page.style.setProperty('--tx', `${((x - 0.5) * 28).toFixed(2)}px`)
      page.style.setProperty('--ty', `${((y - 0.5) * 28).toFixed(2)}px`)

      if (heading) {
        const rect = heading.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const distance = Math.hypot(event.clientX - cx, event.clientY - cy)
        const glowRange = Math.max(rect.width * 0.7, 320)
        const intensity = Math.max(0.3, Math.min(1, 1.2 - distance / glowRange))
        page.style.setProperty('--headline-glow', intensity.toFixed(3))
      }
    }

    const handlePointerLeave = () => {
      if (!page) return
      page.style.setProperty('--mx', '50%')
      page.style.setProperty('--my', '22%')
      page.style.setProperty('--tx', '0px')
      page.style.setProperty('--ty', '0px')
      page.style.setProperty('--headline-glow', '0.45')
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  return (
    <div ref={pageRef} className="subly-page bg-[#0E1117] text-white selection:bg-primary/30">
      <nav className="relative z-40 px-3 sm:px-6 pt-3 sm:pt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between rounded-2xl border border-white/15 bg-[#0E1117]/60 backdrop-blur-xl shadow-[0_14px_40px_rgba(5,10,25,0.35)]">
          <div className="flex items-center gap-4 sm:gap-8">
            <a className="flex items-center" href="#" aria-label="Subly Home">
              <SublyLogo className="nav-logo" />
            </a>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
              <a className="hover:text-white transition-colors" href="#who-we-are">Who We Are</a>
              <a className="hover:text-white transition-colors" href="#what-we-sell">What We Sell</a>
              <a className="hover:text-white transition-colors" href="#policies">Policies</a>
              <a className="hover:text-white transition-colors" href="/privacy-policy">Privacy</a>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-2">
            <button
              className="md:hidden button-lift inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-white"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <span className="material-symbols-rounded">{menuOpen ? 'close' : 'menu'}</span>
            </button>
            <a
              className="hidden md:inline-flex button-lift items-center justify-center bg-primary hover:bg-primary/90 text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-lg shadow-primary/20"
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
            >
              Contact Us
            </a>
            <a
              className="hidden md:inline-flex button-lift items-center justify-center bg-white/5 hover:bg-white/10 border border-white/15 text-white px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all"
              href="/?page=coming-soon&intent=login"
            >
              Login
            </a>
            <a
              className="hidden md:inline-flex button-lift items-center justify-center bg-gradient-to-r from-primary to-accent-purple hover:opacity-90 text-white px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all"
              href="/?page=coming-soon&intent=signup"
            >
              Sign Up
            </a>
          </div>
        </div>
        <div className={`md:hidden max-w-7xl mx-auto mt-2 overflow-hidden transition-all duration-300 ${menuOpen ? 'max-h-72 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'}`}>
          <div className="rounded-2xl border border-white/15 bg-[#0E1117]/80 backdrop-blur-xl p-4 shadow-[0_14px_34px_rgba(5,10,25,0.35)]">
            <div className="flex flex-col gap-2 text-sm text-slate-300">
              <a className="rounded-xl px-3 py-2 hover:bg-white/10 transition-colors" href="#who-we-are" onClick={() => setMenuOpen(false)}>Who We Are</a>
              <a className="rounded-xl px-3 py-2 hover:bg-white/10 transition-colors" href="#what-we-sell" onClick={() => setMenuOpen(false)}>What We Sell</a>
              <a className="rounded-xl px-3 py-2 hover:bg-white/10 transition-colors" href="#policies" onClick={() => setMenuOpen(false)}>Policies</a>
              <a className="rounded-xl px-3 py-2 hover:bg-white/10 transition-colors" href="/privacy-policy" onClick={() => setMenuOpen(false)}>Privacy Policy</a>
              <a className="rounded-xl px-3 py-2 hover:bg-white/10 transition-colors" href="/terms-of-service" onClick={() => setMenuOpen(false)}>Terms of Service</a>
              <a className="rounded-xl px-3 py-2 hover:bg-white/10 transition-colors" href="/data-deletion" onClick={() => setMenuOpen(false)}>Data Deletion</a>
              <a
                className="button-lift mt-2 inline-flex items-center justify-center bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-full text-sm font-semibold transition-all shadow-lg shadow-primary/20"
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
              >
                Contact Us
              </a>
              <a
                className="button-lift inline-flex items-center justify-center bg-white/5 hover:bg-white/10 border border-white/15 text-white px-4 py-2.5 rounded-full text-sm font-semibold transition-all"
                href="/?page=coming-soon&intent=login"
              >
                Login
              </a>
              <a
                className="button-lift inline-flex items-center justify-center bg-gradient-to-r from-primary to-accent-purple hover:opacity-90 text-white px-4 py-2.5 rounded-full text-sm font-semibold transition-all"
                href="/?page=coming-soon&intent=signup"
              >
                Sign Up
              </a>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative pt-24 sm:pt-32 md:pt-36 pb-20 sm:pb-24 overflow-hidden">
        <div className="hero-interactive-bg" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[800px] glow-bg -z-10 animate-pulse-slow" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <div ref={headingRef} className="headline-wrap" data-reveal>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/25 text-primary text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-6 sm:mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              Affordable Access Marketplace
            </div>
            <h1 className="headline-title text-5xl sm:text-6xl md:text-8xl font-extrabold tracking-tight mb-6 sm:mb-8 leading-[1.08]">
              Pay Less. <br /> <span className="gradient-text">Build More.</span>
            </h1>
          </div>

          <p data-reveal data-delay="1" className="max-w-3xl mx-auto text-base sm:text-xl text-slate-300 leading-relaxed mb-10 sm:mb-12">
            Affordable access to premium AI tools, design software, VPNs, and productivity subscriptions for creators,
            freelancers, students, and business owners.
          </p>

          <div data-reveal data-delay="2" className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="button-lift w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-primary via-primary to-accent-purple rounded-full font-bold text-lg hover:opacity-90 transition-all shadow-2xl shadow-primary/30">
              View Available Tools
            </button>
            <a
              className="button-lift inline-flex items-center justify-center w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full font-bold text-lg transition-all backdrop-blur-sm"
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
            >
              Join WhatsApp Group
            </a>
          </div>
        </div>
      </section>

      <section id="who-we-are" className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div data-reveal className="card-hover glass rounded-3xl p-8 sm:p-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-5">Who We Are</h2>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-4xl mb-8">
              Subly is a digital marketplace providing affordable access to premium software and online tools.
            </p>
            <p className="text-slate-400 text-sm sm:text-base mb-6">We help:</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {audience.map((item) => (
                <div key={item} className="card-hover glass rounded-2xl px-4 py-3 text-slate-200 text-sm sm:text-base">
                  {item}
                </div>
              ))}
            </div>
            <p className="mt-8 text-slate-300 text-base sm:text-lg">
              Access powerful tools without paying full international prices.
            </p>
          </div>
        </div>
      </section>

      <section id="what-we-sell" className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div data-reveal className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">What We Sell</h2>
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {categories.map((category, index) => (
              <div key={category.title} data-reveal data-delay={String((index % 4) + 1)} className="card-hover pricing-card glass rounded-3xl p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-5">
                  <span className="material-symbols-rounded text-primary">{category.icon}</span>
                  <h3 className="text-xl font-bold">{category.title}</h3>
                </div>
                <ul className="space-y-3 text-slate-300 text-sm sm:text-base">
                  {category.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="material-symbols-rounded text-primary text-base">check_circle</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-6 sm:gap-8">
          <div data-reveal className="card-hover glass rounded-3xl p-8 sm:p-10">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">How It Works</h2>
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div key={step} className="flex items-center gap-4 rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm">
                    {index + 1}
                  </div>
                  <p className="text-slate-200">{step}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-primary font-semibold">Simple. Fast. Secure.</p>
          </div>

          <div data-reveal data-delay="1" className="card-hover glass rounded-3xl p-8 sm:p-10">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Why Buy From Us</h2>
            <ul className="space-y-4 text-slate-200">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-3">
                  <span className="material-symbols-rounded text-primary">task_alt</span>
                  {benefit}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-slate-300">We focus on reliability and transparency.</p>
          </div>
        </div>
      </section>

      <section id="policies" className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div data-reveal className="card-hover glass rounded-3xl p-8 sm:p-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Delivery Policy</h2>
            <p className="text-slate-300 mb-4">All orders are processed manually. Delivery starts after payment confirmation.</p>
            <p className="text-slate-200 font-semibold mb-2">Standard delivery time:</p>
            <p className="text-primary font-bold mb-3">30 minutes - 6 hours</p>
            <p className="text-slate-400">In rare cases (high demand), delivery may take up to 24 hours.</p>
            <p className="policy-callout mt-5 text-sm text-slate-200">
              See more in our full policies document:{' '}
              <a className="policy-callout-link" href={policyDocument} target="_blank" rel="noreferrer">
                Access & Refund Policy
              </a>
            </p>
          </div>

          <div data-reveal data-delay="1" className="card-hover glass rounded-3xl p-8 sm:p-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Refund Policy</h2>
            <p className="text-slate-300 mb-4">Refunds are only granted if:</p>
            <ul className="space-y-3 text-slate-200 mb-5">
              <li className="flex gap-3"><span className="material-symbols-rounded text-primary">check_circle</span> The product delivered does not match what was ordered</li>
              <li className="flex gap-3"><span className="material-symbols-rounded text-primary">check_circle</span> Access cannot be provided</li>
              <li className="flex gap-3"><span className="material-symbols-rounded text-primary">check_circle</span> Technical issue from our side prevents usage</li>
            </ul>
            <p className="text-slate-300 mb-4">Refund requests must be made within 24 hours of delivery.</p>
            <p className="text-slate-200 font-semibold mb-2">Refund Processing Time</p>
            <p className="text-slate-300 mb-2">Once approved, refunds are processed within 24-72 hours.</p>
            <p className="text-slate-400 mb-4">Processing time may vary depending on payment method. Transaction fees paid to third-party processors are non-refundable.</p>
            <p className="text-slate-200 font-semibold">Important Note</p>
            <p className="text-slate-400 mt-1">Before purchase, please confirm that you understand the product type (e.g. Pro, EDU, Team, Individual access). We clearly state what you are buying to avoid confusion.</p>
            <p className="policy-callout mt-5 text-sm text-slate-200">
              See more in our full policies document:{' '}
              <a className="policy-callout-link" href={policyDocument} target="_blank" rel="noreferrer">
                Access & Refund Policy
              </a>
            </p>
          </div>

          <div data-reveal data-delay="2" className="card-hover glass rounded-3xl p-8 sm:p-10">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4">Disclaimer</h2>
            <p className="text-slate-300 mb-2">We are an independent digital marketplace.</p>
            <p className="text-slate-300 mb-2">We are not officially affiliated with Canva, CapCut, OpenAI, or other listed brands.</p>
            <p className="text-slate-400">All brand names belong to their respective owners.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-12 mb-14 sm:mb-20">
            <div className="col-span-1 lg:col-span-2" data-reveal>
              <a className="flex items-center mb-6" href="#" aria-label="Subly Home">
                <SublyLogo compact />
              </a>
              <p className="text-slate-400 text-sm sm:text-base max-w-xl mb-6">Subly Digital Marketplace. Affordable tools for modern builders.</p>
              <p className="text-slate-300 text-sm">WhatsApp: <a className="text-primary hover:text-white transition-colors" href={whatsappLink} target="_blank" rel="noreferrer">Contact Us</a></p>
              <p className="text-slate-500 text-sm mt-2">Support Hours: 9AM - 9PM (WAT)</p>
            </div>

            <div data-reveal data-delay="1">
              <h4 className="text-white font-bold mb-6">Quick Links</h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li><a className="hover:text-primary transition-colors" href="#who-we-are">Who We Are</a></li>
                <li><a className="hover:text-primary transition-colors" href="#what-we-sell">What We Sell</a></li>
                <li><a className="hover:text-primary transition-colors" href="#policies">Policies</a></li>
              </ul>
            </div>

            <div data-reveal data-delay="2">
              <h4 className="text-white font-bold mb-6">Legal</h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li><a className="hover:text-primary transition-colors" href="/privacy-policy">Privacy Policy</a></li>
                <li><a className="hover:text-primary transition-colors" href="/terms-of-service">Terms of Service</a></li>
                <li><a className="hover:text-primary transition-colors" href="/data-deletion">Data Deletion Instructions</a></li>
              </ul>
            </div>

            <div data-reveal data-delay="3">
              <h4 className="text-white font-bold mb-6">Action</h4>
              <div className="space-y-3">
                <button className="button-lift w-full py-3 rounded-full bg-primary hover:bg-primary/90 transition-colors font-semibold">View Available Tools</button>
                <a
                  className="button-lift inline-flex items-center justify-center w-full py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors font-semibold"
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Join WhatsApp Group
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/5 gap-4">
            <p className="text-xs text-slate-600">&copy; 2026 Subly Digital Marketplace. All rights reserved.</p>
            <div className="flex gap-6">
              <a className="text-slate-600 hover:text-white transition-colors" href="#">
                <span className="material-symbols-rounded text-xl">share</span>
              </a>
              <a className="text-slate-600 hover:text-white transition-colors" href="#">
                <span className="material-symbols-rounded text-xl">alternate_email</span>
              </a>
              <a className="text-slate-600 hover:text-white transition-colors" href="#">
                <span className="material-symbols-rounded text-xl">hub</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default HeroSection
