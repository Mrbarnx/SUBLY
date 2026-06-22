export const POINTS_STORAGE_KEY = 'sublyPointsBalance'
export const POINTS_TRANSACTIONS_KEY = 'sublyPointsTransactions'

export const readPointsBalance = () => Number(window.localStorage.getItem(POINTS_STORAGE_KEY) ?? '0') || 0

export const readPointsTransactions = () => {
  try {
    const transactions = JSON.parse(window.localStorage.getItem(POINTS_TRANSACTIONS_KEY) ?? '[]')
    return Array.isArray(transactions) ? transactions : []
  } catch {
    return []
  }
}

export const savePointsTransaction = (transaction) => {
  const nextTransactions = [
    transaction,
    ...readPointsTransactions().filter((item) => item.id !== transaction.id),
  ].slice(0, 40)

  window.localStorage.setItem(POINTS_TRANSACTIONS_KEY, JSON.stringify(nextTransactions))
  window.dispatchEvent(new Event('subly-points-updated'))
}

export const updatePointsTransaction = (transactionId, updates) => {
  const nextTransactions = readPointsTransactions().map((transaction) =>
    transaction.id === transactionId ? { ...transaction, ...updates, updatedAt: new Date().toISOString() } : transaction,
  )

  window.localStorage.setItem(POINTS_TRANSACTIONS_KEY, JSON.stringify(nextTransactions))
  window.dispatchEvent(new Event('subly-points-updated'))
}

export const addPointsBalance = (points) => {
  const nextBalance = readPointsBalance() + Number(points)
  window.localStorage.setItem(POINTS_STORAGE_KEY, String(nextBalance))
  window.dispatchEvent(new Event('subly-points-updated'))
  return nextBalance
}
