import { useState } from 'react'
import AccountShell from './AccountShell.jsx'
import { getAuthUser, updateAuthUser } from './authState.js'
import { processImageUpload } from './imageTools.js'
import { getActionErrorMessage, notifyError, notifySuccess } from './notifications.js'

const avatarIcons = [
  'person', 'face', 'sentiment_satisfied', 'rocket_launch', 'bolt', 'auto_awesome', 'diamond', 'workspace_premium', 'psychology', 'smart_toy',
  'code', 'design_services', 'palette', 'music_note', 'sports_esports', 'school', 'shield', 'verified', 'public', 'stars',
]

const ProfilePage = () => {
  const user = getAuthUser() ?? {}
  const [profile, setProfile] = useState({
    name: user.name ?? '',
    email: user.email ?? '',
    phone: user.phone ?? '',
    country: user.country ?? 'Nigeria',
    avatarImage: user.avatarImage ?? '',
    avatarIcon: user.avatarIcon ?? '',
    avatarFit: user.avatarFit ?? 'cover',
    avatarPosition: user.avatarPosition ?? 'center',
  })
  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
    confirm: '',
  })
  const [notice, setNotice] = useState('')

  const saveProfile = (event) => {
    event.preventDefault()
    try {
      updateAuthUser(profile)
      setNotice('Profile saved for this browser.')
      notifySuccess('Profile saved', 'Your profile changes are now visible on this device.')
    } catch (error) {
      const message = getActionErrorMessage(error, 'Profile could not be saved.')
      setNotice(message)
      notifyError('Profile save failed', message)
    }
  }

  const savePassword = (event) => {
    event.preventDefault()

    if (!passwords.next || passwords.next !== passwords.confirm) {
      setNotice('Password confirmation does not match.')
      notifyError('Password update failed', 'The new password and confirmation do not match.')
      return
    }

    try {
      updateAuthUser({ passwordUpdatedAt: new Date().toISOString() })
      setPasswords({ current: '', next: '', confirm: '' })
      setNotice('Password change noted for this demo account.')
      notifySuccess('Password updated', 'Your password change has been saved for this demo account.')
    } catch (error) {
      const message = getActionErrorMessage(error, 'Password could not be updated.')
      setNotice(message)
      notifyError('Password update failed', message)
    }
  }

  const uploadAvatar = async (file) => {
    try {
      const result = await processImageUpload(file, 'avatar')
      setProfile({ ...profile, avatarImage: result.dataUrl, avatarIcon: '', avatarFit: 'cover', avatarPosition: 'center' })
      notifySuccess('Profile image ready', result.message)
    } catch (error) {
      notifyError('Profile image failed', getActionErrorMessage(error, 'The profile image could not be uploaded.'))
    }
  }

  return (
    <AccountShell active="profile" eyebrow="Profile" title="Manage your identity.">
      <section className="account-profile-hero">
        <div>
          <span className="dashboard-pill">
            <span className="material-symbols-rounded">verified_user</span>
            Customer profile
          </span>
          <h2>{profile.name || 'Subly Customer'}</h2>
          <p>Your profile keeps delivery contact details, account identity, and security basics ready before checkout.</p>
        </div>
        <div className="account-avatar" aria-hidden="true">
          {profile.avatarImage ? (
            <img src={profile.avatarImage} alt="" style={{ objectFit: profile.avatarFit, objectPosition: profile.avatarPosition }} />
          ) : profile.avatarIcon ? (
            <span className="material-symbols-rounded">{profile.avatarIcon}</span>
          ) : (
            (profile.name || 'S').slice(0, 1).toUpperCase()
          )}
        </div>
      </section>

      {notice ? <div className="account-notice">{notice}</div> : null}

      <section className="account-settings-grid">
        <article className="dashboard-panel account-form account-avatar-panel">
          <div className="dashboard-panel-head">
            <div>
              <p>Profile image</p>
              <h2>Choose your avatar</h2>
            </div>
            <span className="material-symbols-rounded">add_a_photo</span>
          </div>
          <div className="profile-avatar-studio">
            <div className="profile-avatar-preview">
              {profile.avatarImage ? (
                <img src={profile.avatarImage} alt="" style={{ objectFit: profile.avatarFit, objectPosition: profile.avatarPosition }} />
              ) : profile.avatarIcon ? (
                <span className="material-symbols-rounded">{profile.avatarIcon}</span>
              ) : (
                (profile.name || 'S').slice(0, 1).toUpperCase()
              )}
            </div>
            <div className="profile-avatar-actions">
              <label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => uploadAvatar(event.target.files?.[0])}
                />
                <span className="material-symbols-rounded">photo_library</span>
                Upload from gallery
              </label>
              <button type="button" onClick={() => setProfile({ ...profile, avatarImage: '', avatarIcon: '' })}>
                Use name initial
              </button>
            </div>
          </div>
          {profile.avatarImage ? (
            <div className="profile-image-editors">
              <label>
                Fit
                <select value={profile.avatarFit} onChange={(event) => setProfile({ ...profile, avatarFit: event.target.value })}>
                  <option value="cover">Fill frame</option>
                  <option value="contain">Show full image</option>
                </select>
              </label>
              <label>
                Focus
                <select value={profile.avatarPosition} onChange={(event) => setProfile({ ...profile, avatarPosition: event.target.value })}>
                  <option value="center">Center</option>
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </label>
            </div>
          ) : null}
          <div className="profile-icon-grid" aria-label="Avatar icon choices">
            {avatarIcons.map((icon) => (
              <button
                className={profile.avatarIcon === icon && !profile.avatarImage ? 'is-active' : ''}
                key={icon}
                type="button"
                onClick={() => setProfile({ ...profile, avatarIcon: icon, avatarImage: '' })}
                aria-label={`Choose ${icon} avatar`}
              >
                <span className="material-symbols-rounded">{icon}</span>
              </button>
            ))}
          </div>
        </article>

        <form className="dashboard-panel account-form" onSubmit={saveProfile}>
          <div className="dashboard-panel-head">
            <div>
              <p>Personal info</p>
              <h2>Profile details</h2>
            </div>
            <span className="material-symbols-rounded">badge</span>
          </div>
          <label>
            Full name
            <input
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
              placeholder="Your full name"
            />
          </label>
          <label>
            Email address
            <input
              type="email"
              value={profile.email}
              onChange={(event) => setProfile({ ...profile, email: event.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Phone number
            <input
              value={profile.phone}
              onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
              placeholder="+234 000 000 0000"
            />
          </label>
          <label>
            Country
            <input
              value={profile.country}
              onChange={(event) => setProfile({ ...profile, country: event.target.value })}
              placeholder="Nigeria"
            />
          </label>
          <button className="dashboard-primary-btn" type="submit">Save Profile</button>
        </form>

        <form className="dashboard-panel account-form" onSubmit={savePassword}>
          <div className="dashboard-panel-head">
            <div>
              <p>Security</p>
              <h2>Change password</h2>
            </div>
            <span className="material-symbols-rounded">lock_reset</span>
          </div>
          <label>
            Current password
            <input
              type="password"
              value={passwords.current}
              onChange={(event) => setPasswords({ ...passwords, current: event.target.value })}
              placeholder="Current password"
            />
          </label>
          <label>
            New password
            <input
              type="password"
              value={passwords.next}
              onChange={(event) => setPasswords({ ...passwords, next: event.target.value })}
              placeholder="New password"
            />
          </label>
          <label>
            Confirm new password
            <input
              type="password"
              value={passwords.confirm}
              onChange={(event) => setPasswords({ ...passwords, confirm: event.target.value })}
              placeholder="Confirm password"
            />
          </label>
          <button className="dashboard-secondary-btn" type="submit">Update Password</button>
        </form>
      </section>
    </AccountShell>
  )
}

export default ProfilePage
