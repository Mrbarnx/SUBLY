import { useEffect, useMemo, useState } from 'react'

const CURRENCY_KEY = 'sublyCurrency'
const RATES_KEY = 'sublyCurrencyRates'
const RATES_TTL = 1000 * 60 * 60 * 6
const BASE_CURRENCY = 'NGN'
const DEFAULT_DISPLAY_CURRENCY = 'USD'

export const supportedCurrencies = [
  ['USD', 'US Dollar'],
  ['NGN', 'Nigerian Naira'],
  ['GHS', 'Ghanaian Cedi'],
  ['KES', 'Kenyan Shilling'],
  ['GBP', 'British Pound'],
  ['EUR', 'Euro'],
]

export const fallbackRates = {
  USD: 1,
  NGN: 1500,
  GHS: 15,
  KES: 130,
  GBP: 0.79,
  EUR: 0.92,
}

const zeroDecimalCurrencies = ['NGN', 'KES']

const getRoundingStep = (amount) => {
  const absoluteAmount = Math.abs(amount)
  if (absoluteAmount < 10) return 0.1
  if (absoluteAmount < 1000) return 1

  const digitCount = Math.floor(absoluteAmount).toString().length
  return 10 ** Math.max(0, digitCount - 3)
}

const roundUpForDisplay = (amount) => {
  const step = getRoundingStep(amount)
  const roundedAmount = Math.ceil(amount / step) * step
  return Number(roundedAmount.toFixed(2))
}

const getStoredCurrency = () => {
  const storedCurrency = window.localStorage.getItem(CURRENCY_KEY)
  return supportedCurrencies.some(([code]) => code === storedCurrency) ? storedCurrency : DEFAULT_DISPLAY_CURRENCY
}

const getStoredRates = () => {
  try {
    const storedRates = JSON.parse(window.localStorage.getItem(RATES_KEY) ?? '{}')
    if (!storedRates.timestamp || Date.now() - storedRates.timestamp > RATES_TTL) return null

    return storedRates.rates
  } catch {
    return null
  }
}

export const formatCurrency = (ngnAmount, currency = BASE_CURRENCY, rates = fallbackRates) => {
  const targetRate = rates[currency] ?? fallbackRates[currency] ?? 1
  const baseRate = rates[BASE_CURRENCY] ?? fallbackRates[BASE_CURRENCY] ?? 1
  const convertedAmount = currency === BASE_CURRENCY ? ngnAmount : (ngnAmount / baseRate) * targetRate
  const displayAmount = roundUpForDisplay(convertedAmount)
  const isZeroDecimal = zeroDecimalCurrencies.includes(currency)

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: isZeroDecimal ? 0 : 2,
    maximumFractionDigits: isZeroDecimal ? 0 : 2,
  }).format(displayAmount)
}

export const useCurrency = () => {
  const [currency, setCurrencyState] = useState(getStoredCurrency)
  const [rates, setRates] = useState(() => getStoredRates() ?? fallbackRates)

  useEffect(() => {
    let cancelled = false

    const fetchRates = async () => {
      try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD')
        const data = await response.json()
        const nextRates = supportedCurrencies.reduce((acc, [code]) => {
          acc[code] = Number(data?.rates?.[code]) || fallbackRates[code]
          return acc
        }, {})

        if (cancelled) return

        setRates(nextRates)
        window.localStorage.setItem(RATES_KEY, JSON.stringify({ timestamp: Date.now(), rates: nextRates }))
      } catch {
        if (!cancelled) {
          setRates((currentRates) => currentRates ?? fallbackRates)
        }
      }
    }

    if (!getStoredRates()) {
      fetchRates()
    }

    return () => {
      cancelled = true
    }
  }, [])

  const setCurrency = (nextCurrency) => {
    setCurrencyState(nextCurrency)
    window.localStorage.setItem(CURRENCY_KEY, nextCurrency)
  }

  return useMemo(
    () => ({
      currency,
      rates,
      setCurrency,
      formatPrice: (ngnAmount) => formatCurrency(ngnAmount, currency, rates),
      formatUsdPrice: (usdAmount) => formatCurrency(usdAmount * (rates[BASE_CURRENCY] ?? fallbackRates[BASE_CURRENCY]), currency, rates),
    }),
    [currency, rates],
  )
}
