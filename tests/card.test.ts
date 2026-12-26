import { expect, test } from 'vitest'
import { adds, check, slashed, spaced } from '../src/lib/card'

const today = new Date(2026, 11, 24)
const good = { number: '4242 4242 4242 4242', name: 'Priya Nair', expiry: '08/28', code: '123' }

test('tidies what is typed', () => {
  expect(spaced('42424242')).toBe('4242 4242')
  expect(spaced('4242-4242 4x')).toBe('4242 4242 4')
  expect(slashed('828')).toBe('08/28')
  expect(slashed('1228')).toBe('12/28')
  expect(slashed('08/2')).toBe('08/2')
})

test('spots a wrong digit', () => {
  expect(adds('4242 4242 4242 4242')).toBe(true)
  expect(adds('4242 4242 4242 4241')).toBe(false)
  expect(adds('0000 0000 0000 0000')).toBe(false)
  expect(adds('42')).toBe(false)
})

test('accepts a card until the last day of its month', () => {
  expect(check(good, today)).toEqual({})
  expect(check({ ...good, expiry: '12/26' }, today)).toEqual({})
  expect(check({ ...good, expiry: '12/26' }, new Date(2027, 0, 1)).expiry).toBe('This card has run out')
  expect(check({ ...good, expiry: '13/28' }, today).expiry).toBe('Use month and year, such as 08/28')
})

test('names every problem in an empty form', () => {
  expect(Object.keys(check({ number: '', name: ' ', expiry: '', code: '' }, today))).toEqual(['number', 'name', 'expiry', 'code'])
})
