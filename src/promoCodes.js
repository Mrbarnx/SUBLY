import { useEffect, useState } from 'react'

export const PROMOS_STORAGE_KEY = 'sublyAdminPromos'

export const defaultPromoCodes = {
  SUBLY5: {
    code: 'SUBLY5',
    label: '5% off',
    type: 'percent',
    value: 0.05,
    maxDiscount: 1000,
    minSubtotal: 5000,
    active: true,
  },
  SAVE1500: {
    code: 'SAVE1500',
    label: 'Save NGN 1,500',
    type: 'fixed',
    value: 1500,
    maxDiscount: 1500,
    minSubtotal: 10000,
    active: true,
  },
  FIRSTORDER: {
    code: 'FIRSTORDER',
    label: '10% first order deal',
    type: 'percent',
    value: 0.1,
    maxDiscount: 2500,
    minSubtotal: 15000,
    active: true,
  },
}

export const normalizePromoCode = (code) => code.toUpperCase().replace(/[^A-Z0-9]/g, '')

export const normalizePromo = (promo) => {
  const code = normalizePromoCode(promo.code || '')

  return {
    code,
    label: promo.label || code,
    type: promo.type === 'fixed' ? 'fixed' : 'percent',
    value: Math.max(0, Number(promo.value) || 0),
    maxDiscount: Math.max(0, Number(promo.maxDiscount) || 0),
    minSubtotal: Math.max(0, Number(promo.minSubtotal) || 0),
    active: promo.active !== false,
  }
}

export const getStoredPromos = () => {
  try {
    const storedPromos = JSON.parse(window.localStorage.getItem(PROMOS_STORAGE_KEY) ?? '[]')

    if (Array.isArray(storedPromos) && storedPromos.length > 0) {
      return storedPromos.map(normalizePromo).filter((promo) => promo.code)
    }

    return Object.values(defaultPromoCodes).map(normalizePromo)
  } catch {
    return Object.values(defaultPromoCodes).map(normalizePromo)
  }
}

export const saveStoredPromos = (promos) => {
  window.localStorage.setItem(PROMOS_STORAGE_KEY, JSON.stringify(promos.map(normalizePromo)))
}

export const resetStoredPromos = () => {
  window.localStorage.removeItem(PROMOS_STORAGE_KEY)
}

export const usePromos = () => {
  const [promos, setPromosState] = useState(getStoredPromos)

  useEffect(() => {
    const handlePromosChanged = () => setPromosState(getStoredPromos())

    window.addEventListener('storage', handlePromosChanged)
    window.addEventListener('subly-promos-updated', handlePromosChanged)

    return () => {
      window.removeEventListener('storage', handlePromosChanged)
      window.removeEventListener('subly-promos-updated', handlePromosChanged)
    }
  }, [])

  const setPromos = (nextPromos) => {
    const normalizedPromos = nextPromos.map(normalizePromo).filter((promo) => promo.code)
    setPromosState(normalizedPromos)
    saveStoredPromos(normalizedPromos)
    window.dispatchEvent(new Event('subly-promos-updated'))
  }

  return [promos, setPromos]
}

export const getPromoResult = (code, subtotal, promos = getStoredPromos()) => {
  const normalizedCode = normalizePromoCode(code)
  const promo = promos.find((candidate) => candidate.code === normalizedCode)

  if (!normalizedCode) {
    return {
      code: '',
      discount: 0,
      isValid: false,
      message: 'Enter a promo code to check it.',
    }
  }

  if (!promo || !promo.active) {
    return {
      code: normalizedCode,
      discount: 0,
      isValid: false,
      message: 'This promo code is not active.',
    }
  }

  if (subtotal < promo.minSubtotal) {
    return {
      code: normalizedCode,
      discount: 0,
      isValid: false,
      message: `Minimum order for ${normalizedCode} is NGN ${promo.minSubtotal.toLocaleString('en-NG')}.`,
    }
  }

  const rawDiscount = promo.type === 'fixed' ? promo.value : subtotal * promo.value
  const cappedDiscount = promo.maxDiscount ? Math.min(rawDiscount, promo.maxDiscount) : rawDiscount
  const discount = Math.min(subtotal, cappedDiscount)

  return {
    code: normalizedCode,
    discount,
    isValid: true,
    label: promo.label,
    message: `${normalizedCode} applied, ${promo.label}.`,
  }
}
