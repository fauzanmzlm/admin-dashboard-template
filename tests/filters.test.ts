import { describe, expect, test } from 'vitest'
import { passes, sayFilter, tidy } from '../src/lib/filters'

describe('column filters', () => {
  test('words can come in any order', () => {
    expect(passes('Marlow & Finch Interiors', { kind: 'words', words: 'finch mar' })).toBe(true)
    expect(passes('Studio Oduya', { kind: 'words', words: 'studio x' })).toBe(false)
  })
  test('both ends of a stretch count', () => {
    expect([99, 100, 500, 501].map((n) => passes(n, { kind: 'number', from: 100, to: 500 }))).toEqual([false, true, true, false])
    expect(passes(0, { kind: 'number', to: 5 })).toBe(true)
    expect(['2026-12-01', '2026-12-31', '2027-01-01'].map((d) => passes(d, { kind: 'date', from: '2026-12-01', to: '2026-12-31' }))).toEqual([true, true, false])
  })
  test('an empty cell has no number or date to match', () => {
    expect(passes('', { kind: 'number', to: 5 })).toBe(false)
    expect(passes('', { kind: 'date', to: '2026-12-31' })).toBe(false)
  })
  test('nothing asked is no filter, and zero is something', () => {
    expect(tidy({ kind: 'words', words: '  ' })).toBeUndefined()
    expect(tidy({ kind: 'choice', any: [] })).toBeUndefined()
    expect(tidy({ kind: 'number' })).toBeUndefined()
    expect(tidy({ kind: 'number', from: 0 })).toBeDefined()
  })
  test('a tag says it in words', () => {
    expect(sayFilter('Pieces', { kind: 'number', from: 1000, to: 2000 })).toBe('Pieces: 1,000 to 2,000')
    expect(sayFilter('Total', { kind: 'number', to: 5 }, (v) => `€${v}`)).toBe('Total: up to €5')
    expect(sayFilter('Placed', { kind: 'date', from: '2026-12-01' })).toBe('Placed: from 1 Dec 2026')
    expect(sayFilter('Status', { kind: 'choice', any: ['New', 'Late'] })).toBe('Status: New or Late')
    expect(sayFilter('Status', { kind: 'choice', any: ['a', 'b', 'c'] })).toBe('Status: 3 chosen')
  })
})
