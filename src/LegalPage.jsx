import { useEffect } from 'react'
import SublyLogo from './components/SublyLogo.jsx'
import { whatsappSupportLink } from './whatsapp.js'

const whatsappLink = whatsappSupportLink

const LegalPage = ({ page }) => {
  useEffect(() => {
    document.title = `Subly | ${page.title}`
  }, [page.title])

  return (
    <div className="legal-page">
      <div className="legal-shell">
        <div className="legal-nav">
          <a className="legal-logo" href="/" aria-label="Back to Subly home">
            <SublyLogo />
          </a>
          <div>
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/terms-of-service">Terms of Service</a>
            <a href="/data-deletion">Data Deletion</a>
          </div>
        </div>

        <main className="legal-card">
          <p className="legal-eyebrow">Effective Date: {page.effectiveDate}</p>
          <h1>{page.title}</h1>
          <p className="legal-description">{page.description}</p>

          <div className="legal-sections">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                <div>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="legal-actions">
            <a className="legal-primary-btn" href={whatsappLink} target="_blank" rel="noreferrer">
              Contact Support on WhatsApp
            </a>
            <a className="legal-secondary-btn" href="/">
              Back to Homepage
            </a>
          </div>
        </main>
      </div>
    </div>
  )
}

export default LegalPage
