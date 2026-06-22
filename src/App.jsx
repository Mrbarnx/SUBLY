import { useEffect, useState } from 'react'
import './App.css'
import HeroSection from './HeroSection.jsx'
import ShopPage from './ShopPage.jsx'
import AuthScreens from './AuthScreens.jsx'
import DashboardPage from './DashboardPage.jsx'
import ProfilePage from './ProfilePage.jsx'
import SettingsPage from './SettingsPage.jsx'
import OrdersPage from './OrdersPage.jsx'
import WalletPage from './WalletPage.jsx'
import ReferralsPage from './ReferralsPage.jsx'
import ProductDetailPage from './ProductDetailPage.jsx'
import CartPage from './CartPage.jsx'
import CheckoutPage from './CheckoutPage.jsx'
import OrderResultPage from './OrderResultPage.jsx'
import AdminDashboard from './AdminDashboard.jsx'
import LeadCaptureModal from './components/LeadCaptureModal.jsx'
import LegalPage from './LegalPage.jsx'
import ToastCenter from './ToastCenter.jsx'
import { legalPages } from './legalPages.js'
import { isAuthenticated } from './authState.js'

const LEAD_CAPTURED_KEY = 'sublyLeadCaptured'
const authScreens = {
  '/signup': 'signup',
  '/login': 'login',
  '/forgot-password': 'forgot-password',
  '/verify-otp': 'verify-otp',
  '/onboarding': 'onboarding',
}

function App() {
  const currentPath = window.location.pathname
  const search = new URLSearchParams(window.location.search)
  const isShopPage = currentPath === '/shop'
  const isDashboardPage = currentPath === '/dashboard'
  const isProfilePage = currentPath === '/profile'
  const isSettingsPage = currentPath === '/settings'
  const isOrdersPage = currentPath === '/orders'
  const isWalletPage = currentPath === '/wallet'
  const isReferralsPage = currentPath === '/referrals'
  const isCartPage = currentPath === '/cart'
  const isCheckoutPage = currentPath === '/checkout'
  const isAdminPage = currentPath === '/admin'
  const orderStatus = currentPath === '/order/success' ? 'success' : currentPath === '/order/failed' ? 'failed' : ''
  const productSlug = currentPath.startsWith('/product/') ? currentPath.replace('/product/', '') : ''
  const cartProductSlug = search.get('product') ?? ''
  const cartQuantity = Number(search.get('qty') ?? '1') || 1
  const checkoutPromoCode = search.get('promo') ?? ''
  const checkoutItems = (search.get('items') ?? '')
    .split(',')
    .map((item) => {
      const [slug, quantity] = item.split(':')
      return {
        slug: slug?.trim(),
        quantity: Math.max(1, Number(quantity) || 1),
      }
    })
    .filter((item) => item.slug)
  const checkoutProductSlugs = (search.get('products') ?? search.get('product') ?? '')
    .split(',')
    .map((slug) => ({
      slug: slug.trim(),
      quantity: slug.trim() === search.get('product') ? Math.max(1, Number(search.get('qty')) || 1) : 1,
    }))
    .filter((item) => item.slug)
  const authScreen = authScreens[currentPath]
  const legalPage = legalPages[currentPath]
  const protectedRedirect = isDashboardPage ? '/dashboard' : isProfilePage ? '/profile' : isSettingsPage ? '/settings' : isOrdersPage ? '/orders' : isWalletPage ? '/wallet' : isReferralsPage ? '/referrals' : ''
  const shouldShowAuthGate = Boolean(protectedRedirect && !isAuthenticated())

  const [showLeadModal, setShowLeadModal] = useState(() => {
    const captured = window.localStorage.getItem(LEAD_CAPTURED_KEY) === '1'
    return !captured && !isShopPage && !isDashboardPage && !isProfilePage && !isSettingsPage && !isOrdersPage && !isWalletPage && !isReferralsPage && !isCartPage && !isCheckoutPage && !isAdminPage && !orderStatus && !productSlug && !authScreen && !legalPage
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

  const handleClose = () => {
    window.localStorage.setItem(LEAD_CAPTURED_KEY, '1')
    setShowLeadModal(false)
  }

  return (
    <>
      {legalPage ? <LegalPage page={legalPage} /> : authScreen ? <AuthScreens screen={authScreen} /> : shouldShowAuthGate ? <AuthScreens screen="login" redirectTo={protectedRedirect} /> : isAdminPage ? <AdminDashboard /> : isProfilePage ? <ProfilePage /> : isSettingsPage ? <SettingsPage /> : isOrdersPage ? <OrdersPage /> : isWalletPage ? <WalletPage /> : isReferralsPage ? <ReferralsPage /> : isDashboardPage ? <DashboardPage /> : isCartPage ? <CartPage productSlug={cartProductSlug} quantity={cartQuantity} /> : isCheckoutPage ? <CheckoutPage checkoutItems={checkoutItems.length > 0 ? checkoutItems : checkoutProductSlugs} promoCode={checkoutPromoCode} /> : orderStatus ? <OrderResultPage status={orderStatus} orderItems={checkoutItems.length > 0 ? checkoutItems : checkoutProductSlugs} promoCode={checkoutPromoCode} /> : productSlug ? <ProductDetailPage slug={productSlug} /> : isShopPage ? <ShopPage /> : <HeroSection />}
      {showLeadModal ? <LeadCaptureModal onCaptured={handleCaptured} onClose={handleClose} /> : null}
      <ToastCenter />
    </>
  )
}

export default App
