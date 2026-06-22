export const getAppLogoKey = (name = '', label = '', type = '') => {
  const source = `${name} ${label} ${type}`.toLowerCase()

  if (source.includes('gemini')) return 'gemini'
  if (source.includes('github') || source.includes('copilot')) return 'github'
  if (source.includes('coursera')) return 'coursera'
  if (source.includes('proton')) return 'proton'
  if (source.includes('surfshark')) return 'surfshark'
  if (source.includes('spotify')) return 'spotify'
  if (source.includes('youtube')) return 'youtube'
  if (source.includes('gmail') || source.includes('mail')) return 'gmail'
  if (source.includes('notion')) return 'notion'
  if (source.includes('figma')) return 'figma'
  if (source.includes('chatgpt') || source.includes('openai')) return 'chatgpt'
  if (source.includes('canva')) return 'canva'
  if (source.includes('capcut')) return 'capcut'
  if (source.includes('grok')) return 'grok'
  if (source.includes('x premium') || source.includes('twitter')) return 'x'
  if (source.includes('photoshop') || source.includes('adobe')) return 'photoshop'

  return type || 'default'
}
