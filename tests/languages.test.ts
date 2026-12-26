import { expect, test } from 'vitest'
import { firstLanguage, languages, sst, states, yourState } from '@/malaysia'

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

test('SST and the states have what the app needs', () => {
  expect(sst.rates.some((r) => r.rate === sst.usual)).toBe(true)
  expect(states.map((s) => s.id)).toContain(yourState)
  expect(states).toHaveLength(16)
})

test('people start in Malay', () => {
  expect(firstLanguage).toBe('ms')
})
