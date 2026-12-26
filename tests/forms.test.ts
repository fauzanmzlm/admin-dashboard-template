import { expect, test } from 'vitest'
import { addDays, addMonths, longDate, readDate, weekday, weeks } from '../src/lib/dates'
import { account, amount, phone, retype } from '../src/lib/masks'

test('moves dates across months and leap years', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  expect(addMonths('2027-01-31', 1)).toBe('2027-02-28')
  expect(addMonths('2028-01-31', 1)).toBe('2028-02-29')
  expect(addMonths('2026-12-15', -12)).toBe('2025-12-15')
  expect(weekday('2026-12-28')).toBe(0)
  expect(longDate('2026-12-28')).toBe('Monday 28 December 2026')
})

test('lays out a month from Monday to Sunday', () => {
  const dec = weeks('2026-12-24')
  expect(dec[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'])
  expect(dec.at(-1)?.[3]).toBe('2026-12-31')
  expect(dec.every((w) => w.length === 7)).toBe(true)
})

test('reads dates the way people type them', () => {
  const read = (s: string) => readDate(s, '2026-12-24')
  for (const s of ['28/12/2026', '28.12.26', '28 Dec', '28 december 2026', '2026-12-28']) expect(read(s), s).toBe('2026-12-28')
  for (const s of ['31/02/2026', '12/28/2026', 'soon', '28', '', '28/12/026']) expect(read(s), s).toBeUndefined()
})

test('formats numbers', () => {
  expect(phone('60123456789')).toBe('+60 12-345 6789')
  expect(phone('')).toBe('')
  expect(amount('1234567.899')).toBe('1,234,567.89')
  expect(amount('0012')).toBe('12')
  expect(amount('.5')).toBe('0.5')
  expect(account('5123-45678901')).toBe('5123 4567 8901')
})

test('keeps the cursor beside the digit being edited', () => {
  expect(retype(amount, '1,234', '1,2934', 4)).toEqual({ value: '12,934', cursor: 4 })
  expect(retype(amount, '1,234', '1234', 1)).toEqual({ value: '234', cursor: 0 })
  expect(retype(amount, '1,234', '1234', 1, true)).toEqual({ value: '134', cursor: 1 })
  expect(retype(phone, '+351', '+3519', 5)).toEqual({ value: '+351 9', cursor: 6 })
})
