import { createRequire } from 'node:module'
import { createClient } from '@supabase/supabase-js'
import { countries } from 'countries-list'
import { parsePhoneNumberFromString } from 'libphonenumber-js'

const require = createRequire(import.meta.url)
const disposableEmailDomains = require('disposable-email-domains')

const disposableDomainsSet = new Set(
  disposableEmailDomains.map((domain) => String(domain).toLowerCase()),
)

const countryMap = new Map(
  Object.entries(countries)
    .map(([countryCode, country]) => [countryCode, String(country.phone[0] ?? '')])
    .filter(([, dialCode]) => Boolean(dialCode)),
)

const jsonResponse = (status, payload) => ({
  status,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
})

const validatePayload = (payload) => {
  const fullName = String(payload?.fullName ?? '').trim()
  const selectedCountryCode = String(payload?.selectedCountryCode ?? '').trim().toUpperCase()
  const phoneNumber = String(payload?.phoneNumber ?? '').replace(/\D/g, '')
  const email = String(payload?.email ?? '').trim().toLowerCase()
  const wantsUpdates = Boolean(payload?.wantsUpdates)
  const agreed = payload?.agreed === true
  const turnstileToken = String(payload?.turnstileToken ?? '').trim()
  const pagePath = String(payload?.pagePath ?? '/').slice(0, 255)
  const userAgent = String(payload?.userAgent ?? '').slice(0, 1024)

  const fieldErrors = {}

  if (!/^[A-Za-z]+(?:\s+[A-Za-z]+)*$/.test(fullName)) {
    fieldErrors.fullName = 'Use letters only for full name.'
  }

  const dialCode = countryMap.get(selectedCountryCode)
  if (!dialCode) {
    fieldErrors.selectedCountryCode = 'Choose a valid country code.'
  }

  if (!/^\d{7,15}$/.test(phoneNumber)) {
    fieldErrors.phoneNumber = 'Enter a valid phone number for the selected country.'
  } else if (dialCode) {
    const parsedPhone = parsePhoneNumberFromString(`+${dialCode}${phoneNumber}`)
    if (!parsedPhone?.isValid()) {
      fieldErrors.phoneNumber = 'Enter a valid phone number for the selected country.'
    }
  }

  const emailFormatValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const emailDomain = email.split('@')[1] ?? ''
  if (!emailFormatValid) {
    fieldErrors.email = 'Enter a valid email address with @.'
  } else if (disposableDomainsSet.has(emailDomain)) {
    fieldErrors.email = 'Disposable emails are not allowed.'
  }

  if (!agreed) {
    fieldErrors.agreed = 'You must agree before continuing.'
  }

  if (!turnstileToken) {
    fieldErrors.turnstileToken = 'Complete the security check.'
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors }
  }

  return {
    data: {
      fullName,
      selectedCountryCode,
      combinedPhoneNumber: `+${dialCode}${phoneNumber}`,
      email,
      wantsUpdates,
      agreed,
      turnstileToken,
      pagePath,
      userAgent,
    },
  }
}

const verifyTurnstile = async ({ secretKey, token, remoteip }) => {
  const formData = new URLSearchParams()
  formData.set('secret', secretKey)
  formData.set('response', token)
  if (remoteip) {
    formData.set('remoteip', remoteip)
  }

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  })

  return response.json()
}

export const submitLeadRequest = async ({ method, headers = {}, body, env = {} }) => {
  if (method !== 'POST') {
    return jsonResponse(405, { message: 'Method not allowed.' })
  }

  const validation = validatePayload(body)
  if (!validation.data) {
    return jsonResponse(400, {
      message: 'Please complete all required fields correctly.',
      fieldErrors: validation.fieldErrors,
    })
  }

  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY
  const turnstileSecretKey = env.TURNSTILE_SECRET_KEY

  if (!supabaseUrl || !serviceRoleKey || !turnstileSecretKey) {
    return jsonResponse(500, {
      message: 'Lead capture is not fully configured on the server.',
      code: 'server_config_missing',
    })
  }

  let turnstileResult
  try {
    turnstileResult = await verifyTurnstile({
      secretKey: turnstileSecretKey,
      token: validation.data.turnstileToken,
      remoteip: headers['x-forwarded-for'] || headers['X-Forwarded-For'] || '',
    })
  } catch {
    return jsonResponse(502, {
      message: 'Security check could not be completed. Please try again.',
      code: 'turnstile_unreachable',
    })
  }

  if (!turnstileResult?.success) {
    return jsonResponse(400, {
      message: 'Security check failed or expired. Please try again.',
      code: 'turnstile_failed',
    })
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })

  const { error } = await supabase.from('lead_captures').insert({
    full_name: validation.data.fullName,
    phone_number: validation.data.combinedPhoneNumber,
    email: validation.data.email,
    wants_updates: validation.data.wantsUpdates,
    consent: validation.data.agreed,
    source: 'subly-landing',
    page_path: validation.data.pagePath,
    user_agent: validation.data.userAgent,
  })

  if (error) {
    return jsonResponse(502, {
      message: 'Could not save your details right now. Please try again.',
      code: 'database_insert_failed',
    })
  }

  return jsonResponse(200, { ok: true })
}
