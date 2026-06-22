import canvaLogo from '../assets/app-logos/canva.svg'
import capcutLogo from '../assets/app-logos/capcut.svg'
import chatgptLogo from '../assets/app-logos/chatgpt.svg'
import courseraLogo from '../assets/app-logos/coursera.svg'
import figmaLogo from '../assets/app-logos/figma.svg'
import geminiLogo from '../assets/app-logos/gemini.svg'
import githubLogo from '../assets/app-logos/github.svg'
import gmailLogo from '../assets/app-logos/gmail.svg'
import grokLogo from '../assets/app-logos/grok.svg'
import notionLogo from '../assets/app-logos/notion.svg'
import protonLogo from '../assets/app-logos/proton.svg'
import spotifyLogo from '../assets/app-logos/spotify.svg'
import surfsharkLogo from '../assets/app-logos/surfshark.svg'
import xLogo from '../assets/app-logos/x.svg'
import youtubeLogo from '../assets/app-logos/youtube.svg'
import { getAppLogoKey } from '../appLogoUtils.js'

const logoAssets = {
  canva: canvaLogo,
  capcut: capcutLogo,
  chatgpt: chatgptLogo,
  coursera: courseraLogo,
  figma: figmaLogo,
  gemini: geminiLogo,
  github: githubLogo,
  gmail: gmailLogo,
  grok: grokLogo,
  notion: notionLogo,
  proton: protonLogo,
  spotify: spotifyLogo,
  surfshark: surfsharkLogo,
  x: xLogo,
  youtube: youtubeLogo,
}

const logoNames = {
  canva: 'Canva',
  capcut: 'CapCut',
  chatgpt: 'ChatGPT',
  coursera: 'Coursera',
  figma: 'Figma',
  gemini: 'Gemini',
  github: 'GitHub',
  gmail: 'Gmail',
  grok: 'Grok',
  notion: 'Notion',
  proton: 'Proton',
  spotify: 'Spotify',
  surfshark: 'Surfshark',
  x: 'X',
  youtube: 'YouTube',
}

const fallbackLetters = {
  photoshop: 'Ps',
  default: 'S',
}

const AppLogo = ({ name = '', label = '', type = '', className = '' }) => {
  const key = getAppLogoKey(name, label, type)
  const asset = logoAssets[key]
  const title = logoNames[key] || label || name || 'Subly product'
  const fallback = fallbackLetters[key] || fallbackLetters.default

  return (
    <span
      className={`app-logo app-logo--${key} ${asset ? 'has-real-logo' : 'has-fallback-logo'} ${className}`.trim()}
      aria-label={title}
      role="img"
      style={asset ? { '--app-logo-mask': `url("${asset}")` } : undefined}
    >
      {asset ? <span aria-hidden="true" /> : <strong aria-hidden="true">{fallback}</strong>}
    </span>
  )
}

export default AppLogo
