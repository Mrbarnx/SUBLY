export const AUTH_USER_KEY = 'sublyAuthUser'

export const getAuthUser = () => {
  try {
    return JSON.parse(window.localStorage.getItem(AUTH_USER_KEY) ?? 'null')
  } catch {
    return null
  }
}

export const isAuthenticated = () => Boolean(getAuthUser())

export const signInDemoUser = () => {
  const existingUser = getAuthUser()
  const user = {
    ...existingUser,
    name: 'Subly Customer',
    email: 'customer@subly.local',
    phone: existingUser?.phone ?? '',
    country: existingUser?.country ?? 'Nigeria',
    whatsappAlerts: existingUser?.whatsappAlerts ?? true,
    emailUpdates: existingUser?.emailUpdates ?? true,
    orderUpdates: existingUser?.orderUpdates ?? true,
    marketingUpdates: existingUser?.marketingUpdates ?? false,
    securityAlerts: existingUser?.securityAlerts ?? true,
    defaultPayment: existingUser?.defaultPayment ?? 'Bank Transfer',
    signedInAt: new Date().toISOString(),
  }

  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event('subly-auth-updated'))
  return user
}

export const updateAuthUser = (updates) => {
  const nextUser = {
    ...getAuthUser(),
    ...updates,
    updatedAt: new Date().toISOString(),
  }

  window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(nextUser))
  window.dispatchEvent(new Event('subly-auth-updated'))
  return nextUser
}

export const signOutDemoUser = () => {
  window.localStorage.removeItem(AUTH_USER_KEY)
  window.dispatchEvent(new Event('subly-auth-updated'))
}

export const getRedirectTarget = (fallback = '/dashboard') => {
  const redirect = new URLSearchParams(window.location.search).get('redirect')
  try {
    const url = new URL(redirect, window.location.origin)
    if (redirect?.startsWith('/') && url.origin === window.location.origin && !url.pathname.startsWith('//')) return url.pathname + url.search + url.hash
  } catch { return fallback }
  return fallback
}
