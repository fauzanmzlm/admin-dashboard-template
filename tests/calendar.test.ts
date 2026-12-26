import { expect, test } from 'vitest'
import type { CalendarEvent } from '../src/demo/calendar'
import { layDays } from '../src/lib/spans'
import { apply, busy, daysOf, remove } from '../src/pages/calendar/events'

const base: CalendarEvent = { id: 'a', title: 'A', calendar: 'team', day: '2026-01-31', from: 9, to: 10, people: ['Hafiz'] }
const weekly: CalendarEvent = { ...base, day: '2026-12-01', repeat: 'weekly' }

test('repeats fall on the right days', () => {
  expect(daysOf(weekly, '2026-12-20', '2027-01-06')).toEqual(['2026-12-22', '2026-12-29', '2027-01-05'])
  // The 31st becomes the last day of a shorter month, and comes back.
  expect(daysOf({ ...base, repeat: 'monthly' }, '2026-02-01', '2026-04-30')).toEqual(['2026-02-28', '2026-03-31', '2026-04-30'])
  expect(daysOf({ ...base, day: '2026-12-25', repeat: 'yearly' }, '2030-12-01', '2030-12-31')).toEqual(['2030-12-25'])
  expect(daysOf({ ...base, day: '2026-12-24', repeat: 'workdays', ends: '2026-12-29' }, '2026-12-01', '2027-02-01')).toEqual(['2026-12-24', '2026-12-25', '2026-12-28', '2026-12-29'])
  // A long one that began before the first day still counts.
  expect(daysOf({ ...base, day: '2026-12-30', last: '2027-01-03', from: undefined }, '2027-01-02', '2027-01-05')).toEqual(['2026-12-30'])
})
test('one, later and all change different days', () => {
  const days = (list: CalendarEvent[]) => list.flatMap((e) => daysOf(e, '2026-12-01', '2026-12-31').map((d) => `${d.slice(8)} ${e.from}`)).sort()
  expect(days(apply([weekly], 'a', '2026-12-15', 'one', { day: '2026-12-16', from: 14 }))).toEqual(['01 9', '08 9', '16 14', '22 9', '29 9'])
  expect(days(apply([weekly], 'a', '2026-12-15', 'later', { from: 14 }))).toEqual(['01 9', '08 9', '15 14', '22 14', '29 14'])
  expect(days(apply([weekly], 'a', '2026-12-15', 'all', { day: '2026-12-16' }))).toEqual(['02 9', '09 9', '16 9', '23 9', '30 9'])
  expect(days(remove([weekly], 'a', '2026-12-15', 'one'))).toEqual(['01 9', '08 9', '22 9', '29 9'])
  expect(days(remove([weekly], 'a', '2026-12-15', 'later'))).toEqual(['01 9', '08 9'])
  expect(remove([weekly], 'a', '2026-12-15', 'all')).toEqual([])
})
test('people cannot be in two places', () => {
  expect(busy([weekly], { day: '2026-12-08', from: 9.5, to: 11, people: ['Hafiz'] })).toEqual({ who: 'Hafiz', title: 'A' })
  expect(busy([weekly], { day: '2026-12-08', from: 10, to: 11, people: ['Hafiz'] })).toBeUndefined()
})
test('long plans keep one row and never overlap', () => {
  const week = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']
  const laid = layDays([{ day: '2026-12-29', from: 8 }, { day: '2026-12-20', last: '2026-12-29', allDay: true }, { day: '2026-12-30', last: '2027-01-09', allDay: true }], week)
  expect(laid.map(({ lane, start, span, before, after }) => ({ lane, start, span, before, after }))).toEqual([
    { lane: 0, start: 0, span: 2, before: true, after: false }, { lane: 0, start: 2, span: 5, before: false, after: true }, { lane: 1, start: 1, span: 1, before: false, after: false },
  ])
})
