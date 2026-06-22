import { useState } from 'react'
import AccountShell from './AccountShell.jsx'
import { getAuthUser, updateAuthUser } from './authState.js'
import { getActionErrorMessage, notifyError, notifySuccess } from './notifications.js'

const paymentMethods = ['Bank Transfer', 'WhatsApp Order', 'Telegram Order', 'Subly Points']

const SettingsPage = () => {
  const user = getAuthUser() ?? {}
  const [settings, setSettings] = useState({
    emailUpdates: user.emailUpdates ?? true,
    whatsappAlerts: user.whatsappAlerts ?? true,
    orderUpdates: user.orderUpdates ?? true,
    marketingUpdates: user.marketingUpdates ?? false,
    securityAlerts: user.securityAlerts ?? true,
    defaultPayment: user.defaultPayment ?? 'Bank Transfer',
  })
  const [notice, setNotice] = useState('')

  const updateSetting = (key, value) => {
    try {
      const nextSettings = { ...settings, [key]: value }
      setSettings(nextSettings)
      updateAuthUser(nextSettings)
      setNotice('Settings saved.')
      notifySuccess('Settings saved', 'Your account preferences have been updated.')
    } catch (error) {
      const message = getActionErrorMessage(error, 'Settings could not be saved.')
      setNotice(message)
      notifyError('Settings update failed', message)
    }
  }

  return (
    <AccountShell active="settings" eyebrow="Settings" title="Tune your Subly experience.">
      {notice ? <div className="account-notice">{notice}</div> : null}

      <section className="account-settings-grid">
        <article className="dashboard-panel account-settings-card">
          <div className="dashboard-panel-head">
            <div>
              <p>Notifications</p>
              <h2>How Subly should reach you</h2>
            </div>
            <span className="material-symbols-rounded">notifications_active</span>
          </div>
          {[
            ['emailUpdates', 'Email updates', 'Receipts, order status, and important account messages.'],
            ['whatsappAlerts', 'WhatsApp alerts', 'Fast order follow-up and delivery reminders.'],
            ['orderUpdates', 'Order status updates', 'Payment review, processing, and delivery changes.'],
            ['marketingUpdates', 'Deal announcements', 'New tools, promos, and limited offers.'],
            ['securityAlerts', 'Security alerts', 'Login, password, and account safety notices.'],
          ].map(([key, title, description]) => (
            <label className="account-toggle-row" key={key}>
              <span>
                <strong>{title}</strong>
                <small>{description}</small>
              </span>
              <input
                type="checkbox"
                checked={settings[key]}
                onChange={(event) => updateSetting(key, event.target.checked)}
              />
            </label>
          ))}
        </article>

        <article className="dashboard-panel account-settings-card">
          <div className="dashboard-panel-head">
            <div>
              <p>Checkout</p>
              <h2>Payment preference</h2>
            </div>
            <span className="material-symbols-rounded">payments</span>
          </div>
          <div className="account-payment-options">
            {paymentMethods.map((method) => (
              <button
                className={settings.defaultPayment === method ? 'is-active' : ''}
                key={method}
                type="button"
                onClick={() => updateSetting('defaultPayment', method)}
              >
                <span className="material-symbols-rounded">
                  {method === 'Bank Transfer' ? 'account_balance' : method === 'Subly Points' ? 'stars' : method === 'Telegram Order' ? 'send' : 'chat'}
                </span>
                {method}
              </button>
            ))}
          </div>
          <div className="account-security-note">
            <span className="material-symbols-rounded">shield_lock</span>
            <p>Subly will still ask for final confirmation at checkout. These settings only make your next purchase faster.</p>
          </div>
        </article>

        <article className="dashboard-panel account-settings-card account-wide-card">
          <div className="dashboard-panel-head">
            <div>
              <p>Account controls</p>
              <h2>Store preferences</h2>
            </div>
            <span className="material-symbols-rounded">tune</span>
          </div>
          <div className="account-control-grid">
            <a href="/cart">
              <span className="material-symbols-rounded">shopping_cart</span>
              <strong>Review cart</strong>
              <small>Check saved items before paying.</small>
            </a>
            <a href="/dashboard#orders">
              <span className="material-symbols-rounded">receipt_long</span>
              <strong>Order history</strong>
              <small>Track payment and delivery status.</small>
            </a>
            <a href="/privacy-policy">
              <span className="material-symbols-rounded">policy</span>
              <strong>Privacy policy</strong>
              <small>See how account data is handled.</small>
            </a>
          </div>
        </article>
      </section>
    </AccountShell>
  )
}

export default SettingsPage
