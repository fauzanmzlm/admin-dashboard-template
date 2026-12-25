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

/** Quiet keeps colour for charts and statuses. Soft adds pastels in the hue of the brand. */
export const moods = { quiet: 'Quiet', soft: 'Soft' }

export type Theme = { brand: string; mood: keyof typeof moods; greys: keyof typeof greys; font: keyof typeof fonts; corners: keyof typeof corners; spacing: keyof typeof spacings }

/** What src/styles.css already says. Only what differs from it is written. */
export const plain: Theme = { brand: '#18202f', mood: 'quiet', greys: 'cool', font: 'mona', corners: 'normal', spacing: 'normal' }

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

/** How light and how strong each tone is in the soft mood. Text keeps the colours it has. */
const tints: Record<Mode, Record<string, [light: number, chroma: number]>> = {
  light: { bg: [0.979, 0.007], side: [0.945, 0.019], fill: [0.955, 0.014], 'fill-strong': [0.906, 0.034], line: [0.915, 0.018], edge: [0.63, 0.03] },
  dark: { bg: [0.215, 0.028], side: [0.19, 0.034], panel: [0.25, 0.03], pop: [0.29, 0.034], fill: [0.295, 0.034], 'fill-strong': [0.355, 0.05], line: [0.34, 0.034], edge: [0.62, 0.035] },
}
/** Blue, mint, peach and lavender. */
const pastels = [262, 162, 58, 303]
const apartFrom = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)

/** Moves a colour's lightness until it can be read on all of these. */
function readable([light, chroma, hue]: [number, number, number], on: string[], step: number) {
  let hex = toHex([light, chroma, hue])
  for (let l = light; l > 0.05 && l < 0.99 && on.some((b) => contrast(hex, b) < 4.6); l += step) hex = toHex([l, chroma, hue])
  return hex
}

function soften(theme: Theme, mode: Mode, tones: Record<string, string>) {
  const [, strength, angle] = fromHex(theme.brand)
  // A grey has no hue of its own, so it borrows the blue.
  const hue = strength < 0.012 ? 262 : (angle + 360) % 360
  const out = { ...tones, ...Object.fromEntries(Object.entries(tints[mode]).map(([name, [l, c]]) => [name, toHex([l, c, hue])])) }
  if (mode === 'light') out['ink-3'] = '#535c6e'
  // The brand comes first. Then the pastels, without the one that looks most like it.
  const near = pastels.toSorted((a, b) => apartFrom(a, hue) - apartFrom(b, hue))[0]
  const hues = [hue, ...pastels.filter((p) => p !== near)]
  const grounds = [out.bg, out.side, out.panel, out.fill, out['fill-strong']].filter((v) => v !== undefined)
  hues.forEach((h, i) => {
    const soft = mode === 'light' ? toHex([0.932, 0.031, h]) : toHex([0.33, 0.042, h])
    out[`soft-${i + 1}`] = soft
    out[`deep-${i + 1}`] = readable(mode === 'light' ? [0.48, 0.13, h] : [0.82, 0.085, h], [soft, ...grounds], mode === 'light' ? -0.01 : 0.01)
  })
  out.link = readable([mode === 'light' ? 0.48 : 0.78, Math.min(0.2, Math.max(0.1, strength)) * (mode === 'light' ? 1 : 0.6), hue], grounds, mode === 'light' ? -0.01 : 0.01)
  out['good-fill'] = mode === 'light' ? toHex([0.94, 0.035, 165]) : toHex([0.32, 0.04, 165])
  out['warn-fill'] = mode === 'light' ? toHex([0.945, 0.045, 85]) : toHex([0.33, 0.045, 85])
  return out
}

export function tokens(theme: Theme, mode: Mode): Record<string, string> {
  const { act: _act, 'act-hover': _hover, 'on-act': _on, focus = '', ...rest } = base[mode]
  const soft = theme.mood === 'soft'
  const greyed: Record<string, string> = { ...Object.fromEntries(Object.entries(rest).map(([name, hex]) => [name, grey(hex, soft ? 'cool' : theme.greys, mode)])), focus }
  const tones = soft ? soften(theme, mode, greyed) : greyed
  if (!soft && theme.brand.toLowerCase() === plain.brand && theme.greys === 'cool') return base[mode]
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
  const both = { light: tokens(theme, 'light'), dark: tokens(theme, 'dark') }
  // The light block covers :root too, so whatever it changes has to be said again for dark.
  const names = new Set((['light', 'dark'] as const).flatMap((mode) => Object.keys(both[mode]).filter((name) => both[mode][name] !== base[mode][name])))
  const changed = (mode: Mode) => Object.entries(both[mode]).filter(([name]) => names.has(name))
  return [block(':root', shape), block(":root,\n[data-theme='light']", changed('light')), block("[data-theme='dark']", changed('dark'))].filter(Boolean).join('\n\n')
}

export const asFile = (t: Theme) => `import type { Theme } from './lib/theme'

/** Your brand. Try values in the theme maker at /theme, then paste them here. */
export const theme: Theme = { brand: '${t.brand}', mood: '${t.mood}', greys: '${t.greys}', font: '${t.font}', corners: '${t.corners}', spacing: '${t.spacing}' }
`

/** Puts a theme on the page, after the main styles. */
export function wear(theme: Theme) {
  let sheet = document.getElementById('theme')
  if (!sheet) {
    sheet = document.createElement('style')
    sheet.id = 'theme'
  }
  sheet.textContent = css(theme)
  document.documentElement.dataset.mood = theme.mood
  document.head.append(sheet)
  // Without a connection the text shows in the device's own font.
  fonts[theme.font].load().catch(() => {})
}
