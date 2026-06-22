import { useEffect, useState } from 'react'

const ToastCenter = () => {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const addToast = (event) => {
      const toast = event.detail
      setToasts((current) => [toast, ...current].slice(0, 4))
      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== toast.id))
      }, 4200)
    }

    window.addEventListener('subly-notify', addToast)

    return () => {
      window.removeEventListener('subly-notify', addToast)
    }
  }, [])

  if (toasts.length === 0) return null

  return (
    <div className="toast-center" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <article className={`toast-card toast-card--${toast.type}`} key={toast.id}>
          <span className="material-symbols-rounded">{toast.type === 'error' ? 'error' : 'check_circle'}</span>
          <div>
            <strong>{toast.title}</strong>
            {toast.message ? <p>{toast.message}</p> : null}
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
          >
            <span className="material-symbols-rounded">close</span>
          </button>
        </article>
      ))}
    </div>
  )
}

export default ToastCenter
