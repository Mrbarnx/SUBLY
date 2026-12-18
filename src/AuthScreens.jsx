import { useEffect, useMemo, useRef, useState } from 'react'
import { Turnstile } from '@marsidev/react-turnstile'
import { countries } from 'countries-list'
import SublyLogo from './components/SublyLogo.jsx'
import { getRedirectTarget, signInDemoUser } from './authState.js'
import { whatsappSupportLink } from './whatsapp.js'

const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY

const countryOptions = Object.entries(countries)
  .map(([countryCode, country]) => ({
    countryCode,
    dialCode: String(country.phone[0] ?? ''),
  }))
  .filter((country) => country.dialCode)
  .sort((a, b) => a.countryCode.localeCompare(b.countryCode))

const defaultCountryCode = countryOptions.find((country) => country.countryCode === 'NG')?.countryCode ?? countryOptions[0]?.countryCode

const AuthShell = ({ eyebrow, title, description, children, wide = false }) => (
  <div className="auth-page">
    <div className="auth-ambient" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
    <a className="auth-logo" href="/" aria-label="Subly home">
      <SublyLogo />
    </a>
    <main className={`auth-card ${wide ? 'auth-card--wide' : ''}`}>
      <div className="auth-card-glow" aria-hidden="true" />
      <p className="auth-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="auth-description">{description}</p>
      {children}
    </main>
  </div>
)

const TurnstileBox = ({ onSuccess }) => (
  <div className="auth-turnstile">
    {turnstileSiteKey ? (
      <Turnstile
        siteKey={turnstileSiteKey}
        onSuccess={onSuccess}
        onExpire={() => onSuccess('')}
        onError={() => onSuccess('')}
        options={{ theme: 'light', size: 'flexible' }}
      />
    ) : (
      <small>Preview only. Use sample details.</small>
    )}
  </div>
)

const CountryPhoneField = ({ selectedCountryCode, setSelectedCountryCode, phoneNumber, setPhoneNumber }) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const menuRef = useRef(null)

  const selectedCountry = useMemo(
    () => countryOptions.find((country) => country.countryCode === selectedCountryCode) ?? countryOptions[0],
    [selectedCountryCode],
  )

  const filteredCountries = useMemo(() => {
    const normalizedQuery = query.trim().toUpperCase()
    if (!normalizedQuery) return countryOptions

    return countryOptions.filter(
      (country) => country.countryCode.includes(normalizedQuery) || country.dialCode.includes(normalizedQuery),
    )
  }, [query])

  useEffect(() => {
    const closeMenu = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', closeMenu)
    return () => document.removeEventListener('mousedown', closeMenu)
  }, [])

  return (
    <div className="auth-phone-grid">
      <div className="auth-country" ref={menuRef}>
        <label htmlFor="auth-country-code">Country</label>
        <button id="auth-country-code" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
          <span>{selectedCountry?.countryCode ?? '--'}</span>
          <small>+{selectedCountry?.dialCode ?? ''}</small>
          <span aria-hidden="true">⌄</span>
        </button>
        {open ? (
          <div className="auth-country-menu">
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value.replace(/[^A-Za-z0-9]/g, ''))}
              placeholder="Search NG or 234"
            />
            <div>
              {filteredCountries.map((country) => (
                <button
                  key={country.countryCode}
                  type="button"
                  onClick={() => {
                    setSelectedCountryCode(country.countryCode)
                    setQuery('')
                    setOpen(false)
                  }}
                >
                  <span>{country.countryCode}</span>
                  <small>+{country.dialCode}</small>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <label>
        Phone number
        <input
          type="tel"
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, ''))}
          placeholder="8012345678"
          inputMode="numeric"
          autoComplete="tel"
        />
      </label>
    </div>
  )
}

const withRedirect = (path, redirectTo) => `${path}?redirect=${encodeURIComponent(redirectTo)}`

const SignupScreen = ({ redirectTo }) => {
  const [selectedCountryCode, setSelectedCountryCode] = useState(defaultCountryCode)
  const [phoneNumber, setPhoneNumber] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [, setCaptcha] = useState('')

  return (
    <AuthShell
      eyebrow="Create account"
      title="Start buying smarter."
      description="Preview sign-up with sample details. This demo does not create an account or send a code."
      wide
    >
      <form className="auth-form" onSubmit={(event) => {
        event.preventDefault()
        if (!accepted || !event.currentTarget.reportValidity()) return
        window.sessionStorage.setItem('subly.signupPreview', '2026-04-05')
        window.location.assign(withRedirect('/verify-otp', redirectTo))
      }}>
        <div className="auth-form-grid">
          <label>
            Full name
            <input type="text" placeholder="John Doe" autoComplete="name" />
          </label>
          <label>
            Email address
            <input type="email" placeholder="john@example.com" autoComplete="email" />
          </label>
        </div>
        <CountryPhoneField
          selectedCountryCode={selectedCountryCode}
          setSelectedCountryCode={setSelectedCountryCode}
          phoneNumber={phoneNumber}
          setPhoneNumber={setPhoneNumber}
        />
        <div className="auth-form-grid">
          <label>
            Password
            <input type="password" placeholder="Create password" autoComplete="new-password" />
          </label>
          <label>
            Confirm password
            <input type="password" placeholder="Repeat password" autoComplete="new-password" />
          </label>
        </div>
        <div className="auth-check legal-accept">
            <input type="checkbox" id="acceptTerms" name="terms" value="2026-04-05" required checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
            <div>
              <label htmlFor="acceptTerms">I agree to Subly’s <a href="/terms-of-service" target="_blank" rel="noopener noreferrer">Terms of Service</a>.</label>
              <small>Read the <a href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>. Links open in a new tab.</small>
            </div>
          </div>
        <TurnstileBox onSuccess={setCaptcha} />
        <button type="submit" className="auth-submit">
          Continue to preview
          <span aria-hidden="true">→</span>
        </button>
        <p className="auth-switch">Already have an account? <a href={withRedirect('/login', redirectTo)}>Log in</a></p>
      </form>
    </AuthShell>
  )
}

const LoginScreen = ({ redirectTo }) => {
  const [, setCaptcha] = useState('')

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Log in to Subly."
      description="Pick up where you left off: saved products, faster checkout, and order tracking."
    >
      <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
        <label>
          Email address
          <input type="email" placeholder="john@example.com" autoComplete="email" />
        </label>
        <label>
          Password
          <input type="password" placeholder="Your password" autoComplete="current-password" />
        </label>
        <a className="auth-mini-link" href="/forgot-password">Forgot password?</a>
        <TurnstileBox onSuccess={setCaptcha} />
        <a className="auth-submit" href={redirectTo} onClick={() => signInDemoUser()}>
          Log in
          <span className="material-symbols-rounded">login</span>
        </a>
        <p className="auth-switch">Don't have an account? <a href={withRedirect('/signup', redirectTo)}>Sign up</a></p>
      </form>
    </AuthShell>
  )
}

const ForgotPasswordScreen = () => (
  <AuthShell
    eyebrow="Reset access"
    title="Forgot password?"
    description="Enter your account email and we will send a secure reset link."
  >
    <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
      <label>
        Email address
        <input type="email" placeholder="john@example.com" autoComplete="email" />
      </label>
      <a className="auth-submit" href="/login">
        Send reset link
        <span className="material-symbols-rounded">send</span>
      </a>
      <a className="auth-back-link" href="/login">
        <span className="material-symbols-rounded">arrow_back</span>
        Back to login
      </a>
    </form>
  </AuthShell>
)

const OtpScreen = ({ redirectTo }) => {
  const allowed = window.sessionStorage.getItem('subly.signupPreview') === '2026-04-05'
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [seconds, setSeconds] = useState(59)
  const inputRefs = useRef([])

  useEffect(() => {
    if (seconds <= 0) return undefined
    const timer = window.setInterval(() => setSeconds((value) => value - 1), 1000)
    return () => window.clearInterval(timer)
  }, [seconds])

  const updateDigit = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const nextDigits = [...digits]
    nextDigits[index] = digit
    setDigits(nextDigits)

    if (digit && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  if (!allowed) return <p className="auth-switch"><a href="/signup">Return to sign-up to review the terms</a></p>
  return (
    <AuthShell
      eyebrow="Verify email"
      title="Enter your code."
      description="This is a demo. No email was sent."
    >
      <form className="auth-form" onSubmit={(event) => event.preventDefault()}>
        <div className="auth-otp-row">
          {digits.map((digit, index) => (
            <input
              key={`otp-${index}`}
              ref={(element) => {
                inputRefs.current[index] = element
              }}
              type="text"
              value={digit}
              onChange={(event) => updateDigit(index, event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Backspace' && !digits[index] && index > 0) {
                  inputRefs.current[index - 1]?.focus()
                }
              }}
              inputMode="numeric"
              maxLength={1}
              aria-label={`Digit ${index + 1}`}
            />
          ))}
        </div>
        <p className="auth-timer">{seconds > 0 ? `Resend in ${seconds}s` : 'You can resend the code now.'}</p>
        <a className="auth-submit" href={withRedirect('/onboarding', redirectTo)}>
          Verify account
          <span className="material-symbols-rounded">verified</span>
        </a>
        <p className="auth-switch">Didn't receive code? <a href={whatsappSupportLink} target="_blank" rel="noreferrer">Contact support</a></p>
      </form>
    </AuthShell>
  )
}

const OnboardingScreen = ({ redirectTo }) => {
  const [preferences, setPreferences] = useState({
    emailUpdates: true,
    whatsappAlerts: true,
    categoryDrops: false,
  })

  const togglePreference = (key) => {
    setPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }))
  }

  return (
    <AuthShell
      eyebrow="You're in"
      title="Welcome to Subly."
      description="Tune your account so we surface better deals and support updates."
    >
      <div className="auth-preferences">
        {[
          ['emailUpdates', 'Email deal drops', 'Weekly picks, savings alerts, and new products.'],
          ['whatsappAlerts', 'WhatsApp order alerts', 'Delivery and support updates where you already chat.'],
          ['categoryDrops', 'Category interest alerts', 'AI, design, VPN, productivity, and content restocks.'],
        ].map(([key, label, description]) => (
          <button
            key={key}
            type="button"
            className={preferences[key] ? 'is-on' : ''}
            onClick={() => togglePreference(key)}
          >
            <span>
              <strong>{label}</strong>
              <small>{description}</small>
            </span>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
      <a className="auth-submit" href={allowed ? redirectTo || '/shop' : '/signup'} onClick={() => {
        if (allowed) {
          window.sessionStorage.removeItem('subly.signupPreview')
          signInDemoUser()
        }
      }}>
        Start browsing
        <span className="material-symbols-rounded">shopping_bag</span>
      </a>
    </AuthShell>
  )
}

const AuthScreens = ({ screen, redirectTo = getRedirectTarget('/dashboard') }) => {
  if (screen === 'signup') return <SignupScreen redirectTo={redirectTo} />
  if (screen === 'forgot-password') return <ForgotPasswordScreen />
  if (screen === 'verify-otp') return <OtpScreen redirectTo={redirectTo} />
  if (screen === 'onboarding') return <OnboardingScreen redirectTo={redirectTo} />
  return <LoginScreen redirectTo={redirectTo} />
}

export default AuthScreens
