import { useEffect, useState } from 'react'

export const PRODUCTS_STORAGE_KEY = 'sublyAdminProductsV2'

export const productCategories = [
  ['apps', 'All'],
  ['smart_toy', 'AI Tools'],
  ['auto_fix_high', 'Creator Tools'],
  ['code_blocks', 'Developer Tools'],
  ['school', 'Learning'],
  ['shield_lock', 'Privacy & Security'],
  ['play_circle', 'Entertainment'],
  ['verified', 'Social & Verification'],
  ['deployed_code', 'Digital Assets'],
]

export const products = [
  {
    slug: 'chatgpt-plus-private-access',
    name: 'ChatGPT Plus',
    category: 'AI Tools',
    description: 'Private premium AI access for advanced work, research, content, coding, and creative tasks.',
    features: ['GPT-5 Access', 'Image Generation', 'File Uploads', 'Advanced Reasoning', 'Faster Responses', 'Higher Usage Limits'],
    includes: ['Private Access', '30 Days Validity', 'Setup guidance', 'Delivery support'],
    duration: '30 Days',
    price: 10000,
    oldPrice: 20000,
    badge: 'Popular',
    imageLabel: 'AI Workspace',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 6,
    visual: 'ai',
    popular: 99,
    featured: true,
    bestValue: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'gemini-ai-pro-flow-300-30-days',
    name: 'Gemini AI Pro',
    category: 'AI Tools',
    description: 'Gemini Pro access with monthly Flow credits for AI research, workspace tasks, and creative generation.',
    features: ['Gemini Pro', 'Deep Research', 'Large Context Window', 'Google Workspace Integration', 'Flow AI Credits'],
    includes: ['200 to 300 Flow Credits Monthly', '30 Days Validity', 'Activation guidance'],
    duration: '30 Days',
    price: 5500,
    oldPrice: 9000,
    badge: 'Starter',
    imageLabel: 'Gemini Flow',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 5,
    visual: 'ai',
    popular: 92,
    featured: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'gemini-ai-pro-flow-300-4-months',
    name: 'Gemini AI Pro',
    category: 'AI Tools',
    description: 'Longer Gemini Pro access for users who want monthly Flow credits without renewing every month.',
    features: ['Gemini Pro', 'Deep Research', 'Large Context Window', 'Google Workspace Integration', 'Flow AI Credits'],
    includes: ['200 to 300 Flow Credits Monthly', '4 Months Validity', 'Activation guidance'],
    duration: '4 Months',
    price: 17000,
    oldPrice: 36000,
    badge: 'Best Value',
    imageLabel: 'Gemini Flow',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 4,
    visual: 'analytics',
    popular: 95,
    featured: true,
    bestValue: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'gemini-ai-pro-flow-1000-30-days',
    name: 'Gemini AI Pro',
    category: 'AI Tools',
    description: 'Higher Flow credit access for creators, operators, and power users running heavier AI workflows.',
    features: ['Gemini Pro', 'Deep Research', 'Large Context Window', 'Google Workspace Integration', 'Flow AI Credits'],
    includes: ['1000 Flow Credits Monthly', '30 Days Validity', 'Activation guidance'],
    duration: '30 Days',
    price: 10000,
    oldPrice: 18000,
    badge: 'Premium',
    imageLabel: 'Gemini Power',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 4,
    visual: 'ai',
    popular: 89,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'gemini-ai-pro-flow-1000-4-months',
    name: 'Gemini AI Pro',
    category: 'AI Tools',
    description: 'Extended high-credit Gemini Pro access for serious AI work across several months.',
    features: ['Gemini Pro', 'Deep Research', 'Large Context Window', 'Google Workspace Integration', 'Flow AI Credits'],
    includes: ['1000 Flow Credits Monthly', '4 Months Validity', 'Activation guidance'],
    duration: '4 Months',
    price: 30000,
    oldPrice: 72000,
    badge: 'Power Deal',
    imageLabel: 'Gemini Power',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 3,
    visual: 'analytics',
    popular: 96,
    bestValue: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'canva-pro-1-year',
    name: 'Canva Pro',
    category: 'Creator Tools',
    description: 'Premium design access for brand visuals, social posts, flyers, presentations, and quick creative work.',
    features: ['Premium Templates', 'Background Remover', 'Brand Kit', 'Magic Design'],
    includes: ['1 Year Validity', 'Design workspace access', 'Setup support'],
    duration: '1 Year',
    price: 6000,
    oldPrice: 65000,
    badge: 'Best Value',
    imageLabel: 'Design Studio',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 8,
    visual: 'design',
    popular: 98,
    featured: true,
    bestValue: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'capcut-pro-30-days',
    name: 'CapCut Pro',
    category: 'Creator Tools',
    description: 'Premium editing tools for creators making short-form video, ads, captions, and polished social content.',
    features: ['Premium Effects', 'Premium Templates', 'AI Editing Tools', 'Cloud Storage'],
    includes: ['30 Days Validity', 'Pro editing access', 'Delivery support'],
    duration: '30 Days',
    price: 5000,
    oldPrice: 12000,
    badge: 'Creator Pick',
    imageLabel: 'Video Suite',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 6,
    visual: 'stream',
    popular: 88,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'github-copilot-pro-30-days',
    name: 'GitHub Copilot Pro',
    category: 'Developer Tools',
    description: 'AI coding assistance for faster development, cleaner suggestions, and better everyday programming flow.',
    features: ['AI Code Completion', 'Chat Assistance', 'Productivity Boost'],
    includes: ['30 Days Validity', 'Developer setup notes', 'Usage support'],
    duration: '30 Days',
    price: 5000,
    oldPrice: 15000,
    badge: 'Developer Pick',
    imageLabel: 'Code Assistant',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 5,
    visual: 'code',
    popular: 86,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'coursera-plus-1-year',
    name: 'Coursera Plus',
    category: 'Learning',
    description: 'Annual learning access for professional courses, certificates, career growth, and guided projects.',
    features: ['Thousands of Courses', 'Professional Certificates', 'Guided Projects'],
    includes: ['1 Year Validity', 'Learning access guidance', 'Support after delivery'],
    duration: '1 Year',
    price: 60000,
    oldPrice: 250000,
    badge: 'Premium',
    imageLabel: 'Learning Hub',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 2,
    visual: 'desk',
    popular: 77,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'proton-plus-30-days',
    name: 'Proton Plus',
    category: 'Privacy & Security',
    description: 'Secure digital privacy bundle for email, VPN, cloud storage, and safer online work.',
    features: ['Secure Email', 'VPN Access', 'Cloud Storage'],
    includes: ['30 Days Validity', 'Privacy setup support', 'Delivery confirmation'],
    duration: '30 Days',
    price: 6000,
    oldPrice: 18000,
    badge: 'Secure',
    imageLabel: 'Privacy Vault',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 4,
    visual: 'vpn',
    popular: 78,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'surfshark-vpn-30-days',
    name: 'Surfshark VPN',
    category: 'Privacy & Security',
    description: 'Affordable VPN access for safer browsing, regional privacy, and secure internet sessions.',
    features: ['Unlimited Devices', 'Global Servers', 'Online Privacy'],
    includes: ['30 Days Validity', 'Connection setup help', 'Support if blocked'],
    duration: '30 Days',
    price: 5000,
    oldPrice: 16000,
    badge: 'Privacy Pick',
    imageLabel: 'VPN Shield',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 5,
    visual: 'vpn',
    popular: 80,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'spotify-premium-30-days',
    name: 'Spotify Premium',
    category: 'Entertainment',
    description: 'Ad-free music access for daily listening, playlists, offline saves, and smoother streaming.',
    features: ['Ad-Free Music', 'Offline Listening'],
    includes: ['30 Days Validity', 'Premium listening access', 'Setup help'],
    duration: '30 Days',
    price: 900,
    oldPrice: 12000,
    badge: 'Hot Deal',
    imageLabel: 'Music Pass',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 10,
    visual: 'music',
    popular: 94,
    featured: true,
    bestValue: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'youtube-premium-30-days',
    name: 'YouTube Premium',
    category: 'Entertainment',
    description: 'Premium video experience with ad-free viewing, background play, and offline downloads.',
    features: ['Ad-Free Videos', 'Background Play', 'Downloads'],
    includes: ['30 Days Validity', 'Premium viewing access', 'Setup help'],
    duration: '30 Days',
    price: 900,
    oldPrice: 12000,
    badge: 'Hot Deal',
    imageLabel: 'Video Pass',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 10,
    visual: 'stream',
    popular: 93,
    featured: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'x-premium-3-months',
    name: 'X Premium',
    category: 'Social & Verification',
    description: 'Premium X access for creators who need better posting tools, longer content, and reduced ads.',
    features: ['Edit Posts', 'Longer Content', 'Reduced Ads'],
    includes: ['3 Months Validity', 'Premium activation support', 'Delivery confirmation'],
    duration: '3 Months',
    price: 10500,
    oldPrice: 24000,
    badge: 'Creator',
    imageLabel: 'Social Boost',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 4,
    visual: 'analytics',
    popular: 84,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'x-premium-6-months',
    name: 'X Premium',
    category: 'Social & Verification',
    description: 'Longer X Premium access for creators who want better posting features for half a year.',
    features: ['Edit Posts', 'Longer Content', 'Reduced Ads'],
    includes: ['6 Months Validity', 'Premium activation support', 'Delivery confirmation'],
    duration: '6 Months',
    price: 16500,
    oldPrice: 48000,
    badge: 'Best Value',
    imageLabel: 'Social Boost',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 4,
    visual: 'analytics',
    popular: 87,
    bestValue: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'x-premium-plus-super-grok-3-months',
    name: 'X Premium+ + Super Grok',
    category: 'Social & Verification',
    description: 'Premium+ X access bundled with Super Grok for advanced AI features and higher usage limits.',
    features: ['Premium+ Benefits', 'Super Grok Access', 'Advanced AI Features', 'Higher Limits'],
    includes: ['3 Months Validity', 'Premium+ activation support', 'AI access support'],
    duration: '3 Months',
    price: 37500,
    oldPrice: 75000,
    badge: 'Premium+',
    imageLabel: 'Grok Suite',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 3,
    visual: 'ai',
    popular: 90,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'x-premium-plus-super-grok-6-months',
    name: 'X Premium+ + Super Grok',
    category: 'Social & Verification',
    description: 'Extended Premium+ and Super Grok access for creators, operators, and AI-heavy social workflows.',
    features: ['Premium+ Benefits', 'Super Grok Access', 'Advanced AI Features', 'Higher Limits'],
    includes: ['6 Months Validity', 'Premium+ activation support', 'AI access support'],
    duration: '6 Months',
    price: 46000,
    oldPrice: 150000,
    badge: 'Best Value',
    imageLabel: 'Grok Suite',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 3,
    visual: 'ai',
    popular: 92,
    bestValue: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'x-premium-plus-super-grok-12-months',
    name: 'X Premium+ + Super Grok',
    category: 'Social & Verification',
    description: 'Annual Premium+ bundle with Super Grok for long-term creator and AI productivity work.',
    features: ['Premium+ Benefits', 'Super Grok Access', 'Advanced AI Features', 'Higher Limits'],
    includes: ['12 Months Validity', 'Premium+ activation support', 'AI access support'],
    duration: '12 Months',
    price: 65000,
    oldPrice: 300000,
    badge: 'Premium',
    imageLabel: 'Grok Suite',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 2,
    visual: 'ai',
    popular: 91,
    featured: true,
    delivery: '30 min to 6 hours',
  },
  {
    slug: 'verified-gmail-account',
    name: 'Verified Gmail Account',
    category: 'Social & Verification',
    description: 'Ready-to-use verified Gmail account for account setup, verification needs, and digital workflows.',
    features: ['Verified Account', 'Ready to Use', 'Delivery Support'],
    includes: ['Verified Gmail Account', 'Access details', 'Support after delivery'],
    duration: 'One-time',
    price: 3000,
    oldPrice: 5000,
    badge: 'Fast Delivery',
    imageLabel: 'Verified Mail',
    status: 'in-stock',
    availabilityType: 'limited',
    stock: 12,
    visual: 'desk',
    popular: 82,
    delivery: '30 min to 6 hours',
  },
]

export const formatPrice = (price) => `₦${Number(price).toLocaleString('en-NG')}`

export const normalizeProduct = (product) => {
  const stock = Math.max(0, Number(product.stock) || 0)

  return {
    ...product,
    availabilityType: product.availabilityType || 'limited',
    stock,
    status: stock > 0 && product.status !== 'out-of-stock' ? 'in-stock' : 'out-of-stock',
    price: Math.max(0, Number(product.price) || 0),
    oldPrice: Math.max(0, Number(product.oldPrice) || 0),
    popular: Math.max(0, Number(product.popular) || 0),
    featured: Boolean(product.featured),
    bestValue: Boolean(product.bestValue),
    active: product.active !== false,
    badge: product.badge || 'Premium',
    duration: product.duration || '30 Days',
    imageLabel: product.imageLabel || product.name || 'Product',
    delivery: product.delivery || '30 min to 6 hours',
    features: Array.isArray(product.features) ? product.features : [],
    includes: Array.isArray(product.includes) ? product.includes : [],
  }
}

export const getStoredProducts = () => {
  try {
    const storedProducts = JSON.parse(window.localStorage.getItem(PRODUCTS_STORAGE_KEY) ?? '[]')
    return Array.isArray(storedProducts) && storedProducts.length > 0
      ? storedProducts.map(normalizeProduct)
      : products.map(normalizeProduct)
  } catch {
    return products.map(normalizeProduct)
  }
}

export const saveStoredProducts = (nextProducts) => {
  window.localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(nextProducts.map(normalizeProduct)))
}

export const resetStoredProducts = () => {
  window.localStorage.removeItem(PRODUCTS_STORAGE_KEY)
}

export const useProducts = () => {
  const [storeProducts, setStoreProducts] = useState(getStoredProducts)

  useEffect(() => {
    const handleProductsChanged = () => setStoreProducts(getStoredProducts())

    window.addEventListener('storage', handleProductsChanged)
    window.addEventListener('subly-products-updated', handleProductsChanged)

    return () => {
      window.removeEventListener('storage', handleProductsChanged)
      window.removeEventListener('subly-products-updated', handleProductsChanged)
    }
  }, [])

  const updateProducts = (nextProducts) => {
    const normalizedProducts = nextProducts.map(normalizeProduct)
    setStoreProducts(normalizedProducts)
    saveStoredProducts(normalizedProducts)
    window.dispatchEvent(new Event('subly-products-updated'))
  }

  return [storeProducts, updateProducts]
}

export const getSavingsPercent = (product) => {
  if (!product.oldPrice) return 0
  return Math.max(0, Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100))
}

export const getAvailabilityLabel = (product) => {
  if (product.status === 'out-of-stock' || (product.stock ?? 0) <= 0) return 'Out of stock'
  if (product.availabilityType === 'limited') return `${product.stock} slot${product.stock === 1 ? '' : 's'} left`
  if (product.availabilityType === 'instant') return 'In stock'
  return 'Available on request'
}

export const getBuyLink = (product, quantity = 1) => `/checkout?product=${product.slug}&qty=${quantity}`

export const getCartLink = (product, quantity = 1) => `/cart?product=${product.slug}&qty=${quantity}`
