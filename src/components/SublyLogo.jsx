const SublyLogo = ({ compact = false, className = '' }) => {
  return (
    <div className={`subly-logo ${compact ? 'subly-logo--compact' : ''} ${className}`.trim()}>
      <span className="subly-logo-icon" aria-hidden="true">
        <span className="subly-logo-core" />
        <svg viewBox="0 0 24 24" className="subly-logo-check" fill="none" aria-hidden="true">
          <path
            d="M5 12.5L10.2 17.3L19 8.5"
            stroke="white"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="subly-logo-word">Subly</span>
    </div>
  )
}

export default SublyLogo
