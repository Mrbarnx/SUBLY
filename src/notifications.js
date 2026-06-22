export const notify = ({ type = 'success', title = 'Done', message = '' }) => {
  window.dispatchEvent(new CustomEvent('subly-notify', {
    detail: {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type,
      title,
      message,
    },
  }))
}

export const notifySuccess = (title, message = '') => notify({ type: 'success', title, message })

export const notifyError = (title, message = '') => notify({ type: 'error', title, message })

export const getActionErrorMessage = (error, fallback = 'The action could not be completed. Please try again.') => {
  if (error instanceof Error && error.message) return error.message
  if (typeof error === 'string' && error.trim()) return error
  return fallback
}
