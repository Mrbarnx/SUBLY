import { useEffect } from 'react'
import SublyLogo from './components/SublyLogo.jsx'

const whatsappLink = 'https://wa.me/message/WYN2T2XDID7IM1'

const LegalPage = ({ page }) => {
  useEffect(() => {
    document.title = `Subly | ${page.title}`
  }, [page.title])

  return (
    <div className="subly-page min-h-screen bg-[#0E1117] text-white selection:bg-primary/30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-24">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between mb-10">
          <a className="inline-flex items-center" href="/" aria-label="Back to Subly home">
            <SublyLogo />
          </a>
          <div className="flex flex-wrap gap-3 text-sm">
            <a className="button-lift inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white font-semibold" href="/privacy-policy">
              Privacy Policy
            </a>
            <a className="button-lift inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white font-semibold" href="/terms-of-service">
              Terms of Service
            </a>
            <a className="button-lift inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white font-semibold" href="/data-deletion">
              Data Deletion
            </a>
          </div>
        </div>

        <div className="card-hover glass rounded-3xl p-8 sm:p-12">
          <p className="text-primary text-xs font-bold tracking-[0.18em] uppercase mb-3">Effective Date: {page.effectiveDate}</p>
          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-4">{page.title}</h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-10">{page.description}</p>

          <div className="space-y-8">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl sm:text-3xl font-bold mb-3">{section.heading}</h2>
                <div className="space-y-3 text-slate-300 leading-relaxed">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row gap-4">
            <a
              className="button-lift inline-flex items-center justify-center px-6 py-3 rounded-full bg-gradient-to-r from-primary to-accent-purple text-white font-bold"
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
            >
              Contact Support on WhatsApp
            </a>
            <a
              className="button-lift inline-flex items-center justify-center px-6 py-3 rounded-full bg-white/5 border border-white/15 text-white font-semibold"
              href="/"
            >
              Back to Homepage
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LegalPage
