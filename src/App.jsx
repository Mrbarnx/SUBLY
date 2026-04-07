import { useEffect, useState } from 'react'
import './App.css'
import HeroSection from './HeroSection.jsx'
import LeadCaptureModal from './components/LeadCaptureModal.jsx'
import ComingSoonPage from './ComingSoonPage.jsx'
import LegalPage from './LegalPage.jsx'
import { legalPages } from './legalPages.js'

const LEAD_CAPTURED_KEY = 'sublyLeadCaptured'

function App() {
  const currentPath = window.location.pathname
  const search = new URLSearchParams(window.location.search)
  const currentPage = search.get('page')
  const intent = search.get('intent') ?? 'signup'
  const isComingSoonPage = currentPage === 'coming-soon'
  const legalPage = legalPages[currentPath]

  const [showLeadModal, setShowLeadModal] = useState(() => {
    const captured = window.localStorage.getItem(LEAD_CAPTURED_KEY) === '1'
    return !captured && !isComingSoonPage && !legalPage
  })

  useEffect(() => {
    document.body.style.overflow = showLeadModal ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [showLeadModal])

  const handleCaptured = () => {
    window.localStorage.setItem(LEAD_CAPTURED_KEY, '1')
    setShowLeadModal(false)
  }

  return (
    <>
      {legalPage ? <LegalPage page={legalPage} /> : isComingSoonPage ? <ComingSoonPage intent={intent} /> : <HeroSection />}
      {showLeadModal ? <LeadCaptureModal onCaptured={handleCaptured} /> : null}
    </>
  )
}

export default App
