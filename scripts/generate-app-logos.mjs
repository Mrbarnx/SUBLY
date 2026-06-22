import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  siCoursera,
  siFigma,
  siGithub,
  siGmail,
  siGooglegemini,
  siNotion,
  siProton,
  siSpotify,
  siSurfshark,
  siX,
  siYoutube,
} from 'simple-icons'

const icons = {
  gemini: siGooglegemini,
  github: siGithub,
  coursera: siCoursera,
  proton: siProton,
  surfshark: siSurfshark,
  spotify: siSpotify,
  youtube: siYoutube,
  x: siX,
  gmail: siGmail,
  notion: siNotion,
  figma: siFigma,
}

const outputDir = path.join(process.cwd(), 'src', 'assets', 'app-logos')
await mkdir(outputDir, { recursive: true })

await Promise.all(
  Object.entries(icons).map(([name, icon]) => {
    const svg = `<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>${icon.title}</title><path fill="currentColor" d="${icon.path}"/></svg>\n`
    return writeFile(path.join(outputDir, `${name}.svg`), svg)
  }),
)
