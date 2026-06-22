import AccountShell from './AccountShell.jsx'
import { getAuthUser } from './authState.js'

const ReferralsPage = () => {
  const user = getAuthUser()
  const referralCode = `SUBLY-${(user?.name || 'CUSTOMER').replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase() || 'USER'}`
  const referralLink = `https://subly.local/signup?ref=${referralCode}`

  return (
    <AccountShell active="referrals" eyebrow="Referrals" title="Invite friends. Earn rewards.">
      <section className="wallet-hero">
        <div>
          <span className="dashboard-pill">
            <span className="material-symbols-rounded">group_add</span>
            Referral program
          </span>
          <h2>{referralCode}</h2>
          <p>Share Subly with friends and track future rewards here. In production, this will connect to real signup attribution.</p>
        </div>
        <a className="dashboard-primary-btn" href={`https://wa.me/?text=${encodeURIComponent(`Join Subly with my referral link: ${referralLink}`)}`} target="_blank" rel="noreferrer">Share Link</a>
      </section>

      <section className="account-settings-grid">
        <article className="dashboard-panel account-settings-card">
          <div className="dashboard-panel-head">
            <div>
              <p>Your link</p>
              <h2>Referral details</h2>
            </div>
            <span className="material-symbols-rounded">link</span>
          </div>
          <div className="wallet-points-preview">
            <span>Referral code</span>
            <strong>{referralCode}</strong>
            <span>Referral link</span>
            <strong>{referralLink}</strong>
          </div>
        </article>

        <article className="dashboard-panel account-settings-card">
          <div className="dashboard-panel-head">
            <div>
              <p>Stats</p>
              <h2>Coming into focus</h2>
            </div>
            <span className="material-symbols-rounded">analytics</span>
          </div>
          <div className="account-control-grid">
            <a href="/referrals">
              <span className="material-symbols-rounded">person_add</span>
              <strong>0 referrals</strong>
              <small>People who signed up through your link.</small>
            </a>
            <a href="/wallet">
              <span className="material-symbols-rounded">stars</span>
              <strong>0 points</strong>
              <small>Reward points will appear here later.</small>
            </a>
            <a href="/shop">
              <span className="material-symbols-rounded">storefront</span>
              <strong>Browse deals</strong>
              <small>Share something useful with friends.</small>
            </a>
          </div>
        </article>
      </section>
    </AccountShell>
  )
}

export default ReferralsPage
