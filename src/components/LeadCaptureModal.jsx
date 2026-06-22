import { useEffect, useMemo, useRef, useState } from 'react'
import { Turnstile } from '@marsidev/react-turnstile'
import { countries } from 'countries-list'
import { parsePhoneNumberFromString } from 'libphonenumber-js'
import disposableEmailDomains from 'disposable-email-domains'

const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY

const disposableDomainsSet = new Set(
  disposableEmailDomains.map((domain) => String(domain).toLowerCase()),
)

const countryOptions = Object.entries(countries)
  .map(([countryCode, country]) => {
    const dialCode = String(country.phone[0] ?? '')

    return {
      countryCode,
      dialCode,
      label: `${countryCode} +${dialCode}`,
    }
  })
  .filter((country) => country.dialCode)
  .sort((a, b) => a.countryCode.localeCompare(b.countryCode))

const defaultCountryCode = countryOptions.find((country) => country.countryCode === 'NG')?.countryCode ?? countryOptions[0]?.countryCode

const LeadCaptureModal = ({ onCaptured, onClose }) => {
  const [fullName, setFullName] = useState('')
  const [selectedCountryCode, setSelectedCountryCode] = useState(defaultCountryCode)
  const [countrySearch, setCountrySearch] = useState('')
  const [countryMenuOpen, setCountryMenuOpen] = useState(false)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [wantsUpdates, setWantsUpdates] = useState(true)
  const [agreed, setAgreed] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const countryMenuRef = useRef(null)
  const turnstileRef = useRef(null)

  const selectedCountry = useMemo(
    () => countryOptions.find((country) => country.countryCode === selectedCountryCode) ?? null,
    [selectedCountryCode],
  )

  const filteredCountryOptions = useMemo(() => {
    const query = countrySearch.trim().toUpperCase()
    if (!query) return countryOptions

    return countryOptions.filter(
      (country) =>
        country.countryCode.includes(query) ||
        country.dialCode.includes(query),
    )
  }, [countrySearch])

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!countryMenuRef.current?.contains(event.target)) {
        setCountryMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const normalizedEmail = email.trim().toLowerCase()
  const emailDomain = normalizedEmail.split('@')[1] ?? ''

  const nameValid = useMemo(
    () => /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(fullName.trim()),
    [fullName],
  )

  const emailIsValid = useMemo(() => {
    const emailFormatValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    if (!emailFormatValid) return false

    return Boolean(emailDomain) && !disposableDomainsSet.has(emailDomain)
  }, [emailDomain, normalizedEmail])

  const phoneIsValid = useMemo(() => {
    if (!selectedCountry) return false

    const phoneDigits = phoneNumber.trim()
    if (!/^\d{7,15}$/.test(phoneDigits)) return false

    const parsedPhone = parsePhoneNumberFromString(`+${selectedCountry.dialCode}${phoneDigits}`)
    return Boolean(parsedPhone?.isValid())
  }, [phoneNumber, selectedCountry])

  const isFormValid = useMemo(() => {
    const countryValid = Boolean(selectedCountry)
    const captchaValid = Boolean(turnstileToken)
    return nameValid && countryValid && phoneIsValid && emailIsValid && agreed && captchaValid
  }, [agreed, emailIsValid, nameValid, phoneIsValid, selectedCountry, turnstileToken])

  const nameError = !nameValid
    ? 'Use letters only for full name.'
    : ''

  const countryError = !selectedCountry
    ? 'Choose a valid country code.'
    : ''

  const phoneError = !phoneNumber.trim()
    ? 'Phone number is required.'
    : !phoneIsValid
      ? 'Enter a valid phone number for the selected country.'
      : ''

  const emailError = !normalizedEmail
    ? 'Email is required.'
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
      ? 'Enter a valid email address with @.'
      : disposableDomainsSet.has(emailDomain)
        ? 'Disposable emails are not allowed.'
        : ''

  const consentError = !agreed
    ? 'You must agree before continuing.'
    : ''

  const captchaError = !turnstileToken
    ? 'Complete the security check.'
    : ''

  const resetTurnstile = () => {
    setTurnstileToken('')
    turnstileRef.current?.reset?.()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitAttempted(true)
    setErrorMessage('')

    if (!isFormValid) {
      setErrorMessage('Please complete all required fields correctly.')
      return
    }

    if (!selectedCountry) {
      setErrorMessage('Please select a valid country code.')
      return
    }

    if (!turnstileToken) {
      setErrorMessage('Please complete the security check.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/submit-lead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          selectedCountryCode,
          phoneNumber: phoneNumber.trim(),
          email: normalizedEmail,
          wantsUpdates,
          agreed,
          turnstileToken,
          pagePath: window.location.pathname,
          userAgent: navigator.userAgent,
        }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        if (result?.code === 'turnstile_failed') {
          resetTurnstile()
        }

        setErrorMessage(result?.message ?? 'Unable to submit right now. Please try again.')
        return
      }

      onCaptured()
    } catch {
      resetTurnstile()
      setErrorMessage('Unable to submit right now. Check your connection and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm" onClick={handleBackdropClick}>
      <div className="w-full max-w-xl max-h-[92vh] rounded-3xl border border-white/15 bg-[#0B1324]/90 backdrop-blur-xl shadow-[0_30px_80px_rgba(4,10,30,0.65)] overflow-hidden flex flex-col">
        <div className="relative px-6 sm:px-8 pt-7 sm:pt-8 pb-6 border-b border-white/10 bg-gradient-to-r from-primary/20 via-primary/8 to-transparent shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
            aria-label="Close"
          >
            <span className="material-symbols-rounded text-lg">close</span>
          </button>
          <p className="text-primary text-xs font-bold tracking-[0.18em] uppercase mb-3">Get Started</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">Get Priority Access + Free Tool Guide</h2>
          <p className="mt-3 text-slate-300 text-sm sm:text-base">
            Enter your real details to receive stock alerts, deal drops, support updates, and a free premium tools starter guide.
          </p>
        </div>

        <form noValidate onSubmit={handleSubmit} className="px-6 sm:px-8 py-6 sm:py-7 space-y-5 overflow-y-auto">
          <div className="space-y-2">
            <label className="text-sm text-slate-300 font-medium" htmlFor="full-name">Full Name</label>
            <input
              id="full-name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value.replace(/[^A-Za-z\s]/g, ''))}
              placeholder="John Doe"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary/70 focus:ring-2 focus:ring-primary/20"
              autoComplete="name"
              pattern="[A-Za-z\s]+"
              required
            />
            {submitAttempted && nameError ? (
              <p className="text-xs text-rose-300">{nameError}</p>
            ) : null}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm text-slate-300 font-medium" htmlFor="country-code">Country Code</label>
              <div className="relative" ref={countryMenuRef}>
                <button
                  id="country-code"
                  type="button"
                  onClick={() => setCountryMenuOpen((value) => !value)}
                  className="w-full inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary/70 focus:ring-2 focus:ring-primary/20"
                  aria-expanded={countryMenuOpen}
                >
                  <span className="font-semibold tracking-wide">{selectedCountry?.countryCode ?? '--'}</span>
                  <span className="ml-3 text-slate-300">+{selectedCountry?.dialCode ?? ''}</span>
                  <span className="ml-auto material-symbols-rounded text-primary text-[26px] drop-shadow-[0_0_8px_rgba(37,106,244,0.8)]">
                    arrow_drop_down
                  </span>
                </button>

                {countryMenuOpen ? (
                  <div className="absolute z-40 mt-2 w-full rounded-xl border border-white/15 bg-[#0A1327] shadow-[0_20px_50px_rgba(4,10,30,0.6)] overflow-hidden">
                    <div className="p-2 border-b border-white/10">
                      <input
                        type="text"
                        value={countrySearch}
                        onChange={(event) => setCountrySearch(event.target.value.replace(/[^A-Za-z0-9]/g, ''))}
                        placeholder="Search NG or 234"
                        className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs outline-none focus:border-primary/70"
                      />
                    </div>

                    <div className="max-h-56 overflow-y-auto">
                      {filteredCountryOptions.map((country) => (
                        <button
                          key={country.countryCode}
                          type="button"
                          onClick={() => {
                            setSelectedCountryCode(country.countryCode)
                            setCountrySearch('')
                            setCountryMenuOpen(false)
                          }}
                          className="w-full text-left px-3 py-2.5 text-sm text-slate-200 hover:bg-white/10 transition-colors"
                        >
                          <span className="font-semibold">{country.countryCode}</span>
                          <span className="ml-3 text-slate-400">+{country.dialCode}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
              <p className="text-xs text-slate-500">Choose your country code.</p>
              {submitAttempted && countryError ? (
                <p className="text-xs text-rose-300">{countryError}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-300 font-medium" htmlFor="phone-number">Phone Number</label>
              <input
                id="phone-number"
                type="tel"
                value={phoneNumber}
                onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, ''))}
                placeholder="2015550123"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary/70 focus:ring-2 focus:ring-primary/20"
                autoComplete="tel"
                inputMode="numeric"
                pattern="\d+"
                required
              />
              {submitAttempted && phoneError ? (
                <p className="text-xs text-rose-300">{phoneError}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300 font-medium" htmlFor="email-address">Email Address</label>
            <input
              id="email-address"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="john@example.com"
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm outline-none focus:border-primary/70 focus:ring-2 focus:ring-primary/20"
              autoComplete="email"
              required
            />
            <p className="text-xs text-slate-500">Must be a valid email with @ and not a temporary/disposable inbox.</p>
            {submitAttempted && emailError ? (
              <p className="text-xs text-rose-300">{emailError}</p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
            <label className="flex items-start gap-3 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={wantsUpdates}
                onChange={(event) => setWantsUpdates(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-white/20 bg-transparent"
              />
              <span>Send me the free guide plus updates about new tools, discounts, and restock alerts.</span>
            </label>

            <label className="flex items-start gap-3 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-white/20 bg-transparent"
                required
              />
              <span>I agree to be contacted about my order and support requests. (Required)</span>
            </label>
            {submitAttempted && consentError ? (
              <p className="text-xs text-rose-300">{consentError}</p>
            ) : null}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            {turnstileSiteKey ? (
              <Turnstile
                ref={turnstileRef}
                siteKey={turnstileSiteKey}
                onSuccess={(token) => setTurnstileToken(token)}
                onExpire={() => setTurnstileToken('')}
                onError={() => setTurnstileToken('')}
                options={{ theme: 'dark', size: 'flexible' }}
              />
            ) : (
              <p className="text-xs text-teal-300">Turnstile site key missing. Add `VITE_TURNSTILE_SITE_KEY` in your `.env`.</p>
            )}
            {submitAttempted && captchaError ? (
              <p className="mt-2 text-xs text-rose-300">{captchaError}</p>
            ) : null}
          </div>

          <div className="grid sm:grid-cols-3 gap-2 text-xs text-slate-400">
            <p className="inline-flex items-center gap-1.5"><span className="material-symbols-rounded text-primary text-base">redeem</span> Free starter guide</p>
            <p className="inline-flex items-center gap-1.5"><span className="material-symbols-rounded text-primary text-base">lock</span> No spam, secure handling</p>
            <p className="inline-flex items-center gap-1.5"><span className="material-symbols-rounded text-primary text-base">support_agent</span> Priority WhatsApp support</p>
          </div>

          {errorMessage ? (
            <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-400/30 rounded-xl px-3 py-2">{errorMessage}</p>
          ) : null}

          <div className="sticky bottom-0 pt-2 bg-gradient-to-t from-[#0B1324] via-[#0B1324]/95 to-transparent">
            <button
              type="submit"
              disabled={isSubmitting}
              className="button-lift w-full py-3.5 rounded-full bg-gradient-to-r from-primary to-accent-purple text-white font-bold disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit & Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default LeadCaptureModal
