import { contrast, fromHex, toHex } from './colour'

export const fonts = {
  mona: { name: 'Mona Sans', family: 'Mona Sans Variable', load: () => Promise.resolve() },
  geist: { name: 'Geist', family: 'Geist Variable', load: () => import('@fontsource-variable/geist') },
  figtree: { name: 'Figtree', family: 'Figtree Variable', load: () => import('@fontsource-variable/figtree') },
  instrument: { name: 'Instrument Sans', family: 'Instrument Sans Variable', load: () => import('@fontsource-variable/instrument-sans') },
  hanken: { name: 'Hanken Grotesk', family: 'Hanken Grotesk Variable', load: () => import('@fontsource-variable/hanken-grotesk') },
  serif: { name: 'Source Serif', family: 'Source Serif 4 Variable', load: () => import('@fontsource-variable/source-serif-4') },
  device: { name: 'The device’s own', family: '', load: () => Promise.resolve() },
}
export const greys = { cool: 'Cool', plain: 'Plain', warm: 'Warm' }
export const corners = { square: 0, small: 0.5, normal: 1, round: 1.6 }
export const spacings = { tight: 0.9, normal: 1, roomy: 1.08 }

export type Theme = { brand: string; greys: keyof typeof greys; font: keyof typeof fonts; corners: keyof typeof corners; spacing: keyof typeof spacings }

/** What src/styles.css already says. Only what differs from it is written. */
export const plain: Theme = { brand: '#18202f', greys: 'cool', font: 'mona', corners: 'normal', spacing: 'normal' }

type Mode = 'light' | 'dark'
/** The greys and buttons in src/styles.css. Keep the two the same. */
export const base: Record<Mode, Record<string, string>> = {
  light: { bg: '#ffffff', side: '#fafafa', panel: '#ffffff', pop: '#ffffff', fill: '#f3f4f5', 'fill-strong': '#e9eaed', line: '#e8eaed', edge: '#8a92a1', ink: '#18202f', 'ink-2': '#475063', 'ink-3': '#5f687a', act: '#18202f', 'act-hover': '#2c3647', 'on-act': '#ffffff', focus: '#1f3fb5' },
  dark: { bg: '#161b26', side: '#12161f', panel: '#1b212d', pop: '#232a38', fill: '#232a37', 'fill-strong': '#303949', line: '#2c3442', edge: '#78829a', ink: '#eceef2', 'ink-2': '#b9c0cd', 'ink-3': '#98a1b3', act: '#eceef2', 'act-hover': '#ffffff', 'on-act': '#161b26', focus: '#94abf7' },
}

function grey(hex: string, tone: Theme['greys'], mode: Mode) {
  if (tone === 'cool') return hex
  const [light, chroma] = fromHex(hex)
  // Pure white stays white.
  return light > 0.995 ? hex : toHex([light, tone === 'plain' ? 0 : Math.max(0.003, chroma * (mode === 'light' ? 0.6 : 0.3)), 70])
}

/** The brand for buttons and ticked boxes. It gets darker or lighter only when it could not be seen or read. */
function act(brand: string, mode: Mode, tones: Record<string, string | undefined>) {
  const [start, chroma, hue] = fromHex(brand)
  const [bg = '', panel = '', pop = '', ink = ''] = [tones.bg, tones.panel, tones.pop, tones.ink]
  // Near-black buttons turn near-white in the dark theme.
  if (mode === 'dark' && start < 0.35 && chroma < 0.06) return { act: ink, hover: '#ffffff', on: bg }
  const dark = mode === 'light' ? ink : bg
  const text = (hex: string) => (contrast('#ffffff', hex) >= 4.5 ? '#ffffff' : dark)
  const fine = (hex: string) => [bg, panel, pop].every((b) => contrast(hex, b) >= 3) && contrast(text(hex), hex) >= 4.5
  let light = start
  let hex = brand.toLowerCase()
  while (!fine(hex) && (mode === 'light' ? light > 0.1 : light < 0.98)) {
    light += mode === 'light' ? -0.01 : 0.01
    hex = toHex([light, chroma, hue])
  }
  const on = text(hex)
  // Pointing at a button moves it away from its text, so the text stays easy to read.
  return { act: hex, hover: toHex([light + (on === '#ffffff' ? -0.06 : 0.06), chroma, hue]), on }
}

export function tokens(theme: Theme, mode: Mode): Record<string, string> {
  const { act: _act, 'act-hover': _hover, 'on-act': _on, focus = '', ...rest } = base[mode]
  const tones = { ...Object.fromEntries(Object.entries(rest).map(([name, hex]) => [name, grey(hex, theme.greys, mode)])), focus }
  if (theme.brand.toLowerCase() === plain.brand && theme.greys === 'cool') return base[mode]
  const a = act(theme.brand, mode, tones)
  // A grey brand keeps the blue outline, because a grey one is easy to miss.
  const outline: Record<string, string> = fromHex(theme.brand)[1] > 0.06 ? { focus: a.act } : {}
  return { ...tones, act: a.act, 'act-hover': a.hover, 'on-act': a.on, ...outline }
}

const rem = (n: number) => `${Number(n.toFixed(4))}rem`
/** The theme as CSS. Empty when nothing differs from src/styles.css. */
export function css(theme: Theme): string {
  const shape = [
    ...(theme.font === 'mona' ? [] : [['font', theme.font === 'device' ? 'ui-sans-serif, system-ui, sans-serif' : `'${fonts[theme.font].family}', ui-sans-serif, system-ui, sans-serif`]]),
    ...(theme.corners === 'normal' ? [] : [['round', String(corners[theme.corners])]]),
    ...(theme.spacing === 'normal' ? [] : [['spacing', rem(0.25 * spacings[theme.spacing])]]),
  ]
  const block = (where: string, rows: string[][]) => (rows.length ? `${where} {\n${rows.map(([name, value]) => `  --${name}: ${value};`).join('\n')}\n}` : '')
  const changed = (mode: Mode) => Object.entries(tokens(theme, mode)).filter(([name, value]) => value !== base[mode][name])
  return [block(':root', shape), block(":root,\n[data-theme='light']", changed('light')), block("[data-theme='dark']", changed('dark'))].filter(Boolean).join('\n\n')
}

export const asFile = (t: Theme) => `import type { Theme } from './lib/theme'

/** Your brand. Try values in the theme maker at /theme, then paste them here. */
export const theme: Theme = { brand: '${t.brand}', greys: '${t.greys}', font: '${t.font}', corners: '${t.corners}', spacing: '${t.spacing}' }
`

/** Puts a theme on the page, after the main styles. */
export function wear(theme: Theme) {
  let sheet = document.getElementById('theme')
  if (!sheet) {
    sheet = document.createElement('style')
    sheet.id = 'theme'
  }
  sheet.textContent = css(theme)
  document.head.append(sheet)
  // Without a connection the text shows in the device's own font.
  fonts[theme.font].load().catch(() => {})
}
