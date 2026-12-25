import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { contrast, fromHex, toHex } from '../src/lib/colour'
import { asFile, base, css, plain, type Theme, tokens } from '../src/lib/theme'

test('colours survive the way there and back', () => {
  for (const hex of ['#1f3fb5', '#f0b429', '#ffffff', '#000000', '#74326a', '#00ff00']) expect(toHex(fromHex(hex))).toBe(hex)
  expect(contrast('#ffffff', '#000000')).toBeCloseTo(21)
})

test('any colour gives buttons people can see and read', () => {
  const brands = [plain.brand, '#ffffff', '#000000', '#ffff00', '#808080']
  for (let hue = 0; hue < 360; hue += 15) for (const light of [0.2, 0.45, 0.7, 0.9]) brands.push(toHex([light, 0.14, hue]))
  for (const greys of ['cool', 'plain', 'warm'] as const)
    for (const mode of ['light', 'dark'] as const)
      for (const brand of brands) {
        const t = tokens({ ...plain, brand, greys }, mode)
        const at = `${brand} ${greys} ${mode}`
        expect(contrast(t.act!, t['on-act']!), at).toBeGreaterThanOrEqual(4.5)
        expect(contrast(t['act-hover']!, t['on-act']!), at).toBeGreaterThanOrEqual(4.5)
        for (const behind of [t.bg!, t.panel!, t.pop!]) expect(contrast(t.act!, behind), at).toBeGreaterThanOrEqual(2.99)
        for (const ink of [t.ink!, t['ink-2']!, t['ink-3']!]) expect(contrast(ink, t.fill!), at).toBeGreaterThanOrEqual(4.5)
      }
})

test('the greys here match the stylesheet', () => {
  const [light = '', dark = ''] = readFileSync('src/styles.css', 'utf8').split("[data-theme='dark'] {")
  for (const [mode, text] of [['light', light], ['dark', dark]] as const) for (const [name, hex] of Object.entries(base[mode])) expect(text).toContain(`--${name}: ${hex};`)
})

test('writes only what changed', () => {
  expect(css(plain)).toBe('')
  const look: Theme = { ...plain, corners: 'round', spacing: 'tight' }
  expect(css(look)).toBe(':root {\n  --round: 1.6;\n  --spacing: 0.225rem;\n}')
  expect(asFile(look)).toContain("corners: 'round'")
})

test('soft colours stay easy to read, whatever the brand', () => {
  const brands = ['#2848c2', '#1f6b5c', '#5c4a9e', '#808080', '#000000', '#ffff00']
  for (let hue = 0; hue < 360; hue += 15) for (const light of [0.3, 0.55, 0.85]) brands.push(toHex([light, 0.14, hue]))
  for (const mode of ['light', 'dark'] as const)
    for (const brand of brands) {
      const t = tokens({ ...plain, brand, mood: 'soft' }, mode)
      const at = `${brand} ${mode}`
      const grounds = [t.bg!, t.side!, t.panel!, t.fill!, t['fill-strong']!]
      expect(contrast(t.act!, t['on-act']!), at).toBeGreaterThanOrEqual(4.5)
      for (const ground of grounds) for (const text of [t.link!, t.ink!, t['ink-2']!]) expect(contrast(text, ground), at).toBeGreaterThanOrEqual(4.5)
      for (const ground of [t.bg!, t.side!, t.fill!]) expect(contrast(t['ink-3']!, ground), at).toBeGreaterThanOrEqual(4.5)
      expect(contrast(t.edge!, t.bg!), at).toBeGreaterThanOrEqual(3)
      for (const n of [1, 2, 3, 4]) {
        expect(contrast(t[`deep-${n}`]!, t[`soft-${n}`]!), at).toBeGreaterThanOrEqual(4.5)
        expect(contrast(t['ink-2']!, t[`soft-${n}`]!), at).toBeGreaterThanOrEqual(4.5)
        for (const ground of grounds) expect(contrast(t[`deep-${n}`]!, ground), at).toBeGreaterThanOrEqual(4.5)
      }
      expect(new Set([1, 2, 3, 4].map((n) => t[`soft-${n}`])).size, at).toBe(4)
    }
})

test('a colour changed for light never shows in dark', () => {
  for (const mood of ['quiet', 'soft'] as const)
    for (const brand of ['#1f6b5c', '#5c4a9e', '#2848c2', '#18202f', '#b0492e']) {
      const [light = '', dark = ''] = css({ ...plain, brand, mood }).split("[data-theme='dark']")
      const names = (block: string) => [...block.matchAll(/--([\w-]+):/g)].map((m) => m[1]).sort()
      expect(names(dark), `${mood} ${brand}`).toEqual(names(light))
    }
})
