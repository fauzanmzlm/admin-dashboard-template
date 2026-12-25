import { expect, test } from 'vitest'
import { isQuiet, laterThan } from '@/lib/notices'
import { byDay, dayLabel, type Notice } from '@/ui/notices'

const quiet = { on: true, from: '19:00', to: '07:30', days: [6] }
const thursday = '2026-12-24'

test('quiet hours can go past midnight, and take whole days', () => {
  expect(['18:59', '19:00', '23:30', '07:29', '07:30'].map((time) => isQuiet(quiet, { day: thursday, time }))).toEqual([false, true, true, true, false])
  expect(isQuiet(quiet, { day: '2026-12-27', time: '12:00' })).toBe(true)
  expect(isQuiet({ ...quiet, on: false }, { day: '2026-12-27', time: '23:00' })).toBe(false)
  expect(isQuiet({ ...quiet, from: '12:00', to: '13:00' }, { day: thursday, time: '14:00' })).toBe(false)
})

test('reminders are always ahead', () => {
  expect(laterThan({ day: thursday, time: '14:24' }).map((l) => `${l.at.day} ${l.at.time}`)).toEqual(['2026-12-24 15:24', '2026-12-24 18:00', '2026-12-25 08:00', '2026-12-28 08:00'])
  expect(laterThan({ day: '2026-12-27', time: '23:10' }).map((l) => l.label)).toEqual(['Tomorrow morning'])
})

test('repeats of one day share a line, unless people search', () => {
  const one = (id: string, day: string, time: string, fold?: Notice['fold']): Notice => ({ id, title: id, day, time, fold })
  const fold = { id: 'p', many: 'packed' }
  const list = [one('a', thursday, '09:00', fold), one('b', thursday, '11:00'), one('c', thursday, '10:00', fold), one('d', '2026-12-23', '10:00', fold)]
  const ids = (folded?: boolean) => byDay(list, folded).map(([, groups]) => groups.map((g) => g.map((n) => n.id)))
  expect(ids()).toEqual([[['b'], ['c', 'a']], [['d']]])
  expect(ids(false)).toEqual([[['b'], ['c'], ['a']], [['d']]])
})

test('days have the names people use', () => {
  expect(['2026-12-24', '2026-12-23', '2026-12-25', '2026-12-21', '2026-12-17'].map((d) => dayLabel(d, thursday))).toEqual(['Today', 'Yesterday', 'Tomorrow', 'Monday', 'Thursday 17 December 2026'])
})
