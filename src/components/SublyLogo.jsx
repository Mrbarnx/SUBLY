import sublyLogo from '../assets/brand/subly-logo.png'
import sublyLogoDark from '../assets/brand/subly-logo-dark.png'
import sublyLogoGlowDark from '../assets/brand/subly-logo-glow-dark.png'
import sublyLogoWhite from '../assets/brand/subly-logo-white.png'
import sublyLogomark from '../assets/brand/subly-logomark.png'

const logoAssets = {
  default: sublyLogo,
  dark: sublyLogoDark,
  glowDark: sublyLogoGlowDark,
  white: sublyLogoWhite,
  mark: sublyLogomark,
}

const logoLabels = {
  default: 'Subly',
  dark: 'Subly',
  glowDark: 'Subly',
  white: 'Subly',
  mark: 'Subly logomark',
}

const SublyLogo = ({ compact = false, className = '', variant = 'default' }) => {
  const resolvedVariant = compact ? 'mark' : variant
  const logoSrc = logoAssets[resolvedVariant] || logoAssets.default

  return (
    <span className={`subly-logo subly-logo--${resolvedVariant} ${compact ? 'subly-logo--compact' : ''} ${className}`.trim()}>
      <img src={logoSrc} alt={logoLabels[resolvedVariant] || 'Subly'} />
    </span>
  )
}

export default SublyLogo
