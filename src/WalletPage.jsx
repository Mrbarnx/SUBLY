import { useEffect, useState } from 'react'
import AccountShell from './AccountShell.jsx'
import { useCurrency } from './currency.js'
import { readPointsBalance, readPointsTransactions, savePointsTransaction } from './pointsStorage.js'
import { getActionErrorMessage, notifyError, notifySuccess } from './notifications.js'

const MIN_USD = 5
const MAX_USD = 500
const POINTS_RATE = 10

const bankDetails = {
  bankName: 'Add your bank name',
  accountName: 'Subly Digital Services',
  accountNumber: '0000000000',
}

const usdtDetails = {
  network: 'USDT TRC20',
  walletAddress: 'Add your USDT wallet address',
}

const WalletPage = () => {
  const { formatUsdPrice } = useCurrency()
  const [usdAmount, setUsdAmount] = useState(MIN_USD)
  const [method, setMethod] = useState('bank')
  const [proofName, setProofName] = useState('')
  const [balance, setBalance] = useState(readPointsBalance)
  const [transactions, setTransactions] = useState(readPointsTransactions)
  const [notice, setNotice] = useState('')
  const [reference] = useState(() => `SP-${String(Date.now()).slice(-5)}`)
  const clampedUsdAmount = Math.min(MAX_USD, Math.max(MIN_USD, Number(usdAmount) || MIN_USD))
  const points = clampedUsdAmount * POINTS_RATE

  const submitDeposit = (event) => {
    event.preventDefault()

    try {
      savePointsTransaction({
        id: reference,
        status: 'Payment Review',
        method: method === 'bank' ? 'Bank Transfer' : 'USDT',
        usdAmount: clampedUsdAmount,
        points,
        proofName,
        createdAt: new Date().toISOString(),
      })
      setNotice('Subly Points purchase submitted for review.')
      setTransactions(readPointsTransactions())
      notifySuccess('Points request submitted', 'Your Subly Points purchase is waiting for admin confirmation.')
    } catch (error) {
      const message = getActionErrorMessage(error, 'Points purchase request could not be submitted.')
      setNotice(message)
      notifyError('Points request failed', message)
    }
  }

  useEffect(() => {
    const refreshPoints = () => {
      setBalance(readPointsBalance())
      setTransactions(readPointsTransactions())
    }

    window.addEventListener('storage', refreshPoints)
    window.addEventListener('subly-points-updated', refreshPoints)

    return () => {
      window.removeEventListener('storage', refreshPoints)
      window.removeEventListener('subly-points-updated', refreshPoints)
    }
  }, [])

  return (
    <AccountShell active="wallet" eyebrow="Wallet" title="Buy Subly Points.">
      <section className="wallet-hero">
        <div>
          <span className="dashboard-pill">
            <span className="material-symbols-rounded">stars</span>
            1 USD equals 10 points
          </span>
          <h2>{balance} points</h2>
          <p>Subly Points let logged-in users pay faster. Minimum purchase is {formatUsdPrice(MIN_USD)} and maximum purchase is {formatUsdPrice(MAX_USD)}.</p>
        </div>
        <a className="dashboard-secondary-btn" href="/orders">View Orders</a>
      </section>

      {notice ? <div className="account-notice">{notice}</div> : null}

      <section className="account-settings-grid">
        <form className="dashboard-panel wallet-form" onSubmit={submitDeposit}>
          <div className="dashboard-panel-head">
            <div>
              <p>Buy points</p>
              <h2>Choose amount</h2>
            </div>
            <span className="material-symbols-rounded">account_balance_wallet</span>
          </div>
          <label>
            Amount in USD
            <input
              type="number"
              min={MIN_USD}
              max={MAX_USD}
              value={usdAmount}
              onChange={(event) => setUsdAmount(event.target.value)}
            />
          </label>
          <div className="wallet-points-preview">
            <span>You pay</span>
            <strong>{formatUsdPrice(clampedUsdAmount)}</strong>
            <span>You get</span>
            <strong>{points} Subly Points</strong>
          </div>
          <div className="account-payment-options">
            <button className={method === 'bank' ? 'is-active' : ''} type="button" onClick={() => setMethod('bank')}>
              <span className="material-symbols-rounded">account_balance</span>
              Bank Transfer
            </button>
            <button className={method === 'usdt' ? 'is-active' : ''} type="button" onClick={() => setMethod('usdt')}>
              <span className="material-symbols-rounded">currency_bitcoin</span>
              USDT
            </button>
          </div>
          <div className="checkout-bank-panel">
            {method === 'bank' ? (
              <>
                <div>
                  <span>Bank</span>
                  <strong>{bankDetails.bankName}</strong>
                </div>
                <div>
                  <span>Account name</span>
                  <strong>{bankDetails.accountName}</strong>
                </div>
                <div>
                  <span>Account number</span>
                  <strong>{bankDetails.accountNumber}</strong>
                </div>
              </>
            ) : (
              <>
                <div>
                  <span>Network</span>
                  <strong>{usdtDetails.network}</strong>
                </div>
                <div>
                  <span>Wallet address</span>
                  <strong>{usdtDetails.walletAddress}</strong>
                </div>
                <div>
                  <span>Amount</span>
                  <strong>{clampedUsdAmount} USDT</strong>
                </div>
              </>
            )}
            <div className="checkout-reference">
              <span>Reference</span>
              <strong>{reference}</strong>
            </div>
            <label className="checkout-receipt-upload">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(event) => setProofName(event.target.files?.[0]?.name ?? '')}
              />
              <span className="material-symbols-rounded">add_circle</span>
              <strong>{proofName || 'Upload payment proof'}</strong>
            </label>
          </div>
          <button className="dashboard-primary-btn" type="submit">Submit Points Purchase</button>
        </form>

        <article className="dashboard-panel account-settings-card">
          <div className="dashboard-panel-head">
            <div>
              <p>Activity</p>
              <h2>Recent point purchases</h2>
            </div>
            <span className="material-symbols-rounded">history</span>
          </div>
          {transactions.length > 0 ? (
            <div className="wallet-transactions">
              {transactions.slice(0, 5).map((transaction) => (
                <article key={transaction.id}>
                  <span>{transaction.status}</span>
                  <strong>{transaction.points} points</strong>
                  <small>{transaction.method}, {transaction.usdAmount} USD</small>
                </article>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty-state">
              <span className="material-symbols-rounded">stars</span>
              <h3>No points yet.</h3>
              <p>Buy Subly Points and your requests will be tracked here after submission.</p>
            </div>
          )}
        </article>
      </section>
    </AccountShell>
  )
}

export default WalletPage
