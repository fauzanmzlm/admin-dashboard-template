import { expect, test } from 'vitest'
import { countries, languages } from '@/countries'

const files = import.meta.glob<{ default: Record<string, string> }>('../src/languages/*.ts', { eager: true })
const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join(' ')

test('every language but English has a file', () => {
  for (const l of languages) if (l.id !== 'en') expect(files[`../src/languages/${l.id}.ts`]).toBeDefined()
})

test('translations keep every {value} of the English', () => {
  for (const [file, { default: words }] of Object.entries(files)) {
    for (const [from, to] of Object.entries(words)) for (const hole of holes(to).split(' ')) expect(holes(from), `${file}: ${from}`).toContain(hole)
  }
})

test('every country has what the app needs', () => {
  for (const c of Object.values(countries)) {
    expect(() => new Intl.NumberFormat('en', { style: 'currency', currency: c.currency })).not.toThrow()
    expect(c.tax.rates.some((r) => r.rate === c.tax.usual)).toBe(true)
    expect(c.weekend.every((d) => d >= 0 && d < 7)).toBe(true)
  }
})
