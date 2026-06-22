export const ORDERS_STORAGE_KEY = 'sublyOrders'

export const readStoredOrders = () => {
  try {
    const storedOrders = JSON.parse(window.localStorage.getItem(ORDERS_STORAGE_KEY) ?? '[]')
    return Array.isArray(storedOrders) ? storedOrders : []
  } catch {
    return []
  }
}

export const saveStoredOrder = (order) => {
  const existingOrders = readStoredOrders()
  const nextOrders = [
    order,
    ...existingOrders.filter((existingOrder) => existingOrder.id !== order.id),
  ].slice(0, 20)

  window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders))
  window.dispatchEvent(new Event('subly-orders-updated'))
}

export const updateStoredOrder = (orderId, updates) => {
  const nextOrders = readStoredOrders().map((order) =>
    order.id === orderId ? { ...order, ...updates, updatedAt: new Date().toISOString() } : order,
  )

  window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders))
  window.dispatchEvent(new Event('subly-orders-updated'))
}
