import { expect, test } from 'vitest'
import { addPeriods, endOf, periodName, readTime, startOf, weekNumber } from '../src/lib/dates'

test('weeks, quarters and years start and end on the right day', () => {
  expect(startOf('2027-01-01', 'week')).toBe('2026-12-28')
  expect(startOf('2026-12-24', 'quarter')).toBe('2026-10-01')
  expect(endOf('2028-02-10', 'month')).toBe('2028-02-29')
  expect(endOf('2026-05-10', 'quarter')).toBe('2026-06-30')
  expect(addPeriods('2026-10-01', 'quarter', 1)).toBe('2027-01-01')
  expect(periodName('2026-08-01', 'quarter')).toBe('Q3 2026')
})

test('week numbers follow the Thursday', () => {
  // 2026 has 53 weeks, so the first days of 2027 still belong to it.
  expect(['2026-01-01', '2026-12-24', '2027-01-03', '2027-01-04', '2024-12-30'].map(weekNumber)).toEqual([1, 52, 53, 1, 1])
})

test('times are read the way people write them', () => {
  expect(['9', '930', '9:30', '9.30 pm', '12am', '12 pm', '21h30', '00:00'].map(readTime)).toEqual(['09:00', '09:30', '09:30', '21:30', '00:00', '12:00', '21:30', '00:00'])
  expect(['', 'soon', '24:00', '9:75', '13pm', '9:3'].map(readTime)).toEqual(Array(6).fill(undefined))
})
