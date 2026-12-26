import { expect, test } from 'vitest'
import { firings, mix, now, orders } from '../src/demo/data'
import { clash, freeStarts, headline, nextGap } from '../src/pages/production/schedule'
import { clock } from '../src/lib/format'

test('a load may start the moment another ends', () => {
  expect(clash(firings, 1, 20, 22)).toBeUndefined()
  expect(clash(firings, 1, 19.5, 22)?.id).toBe('f2')
})

test('only offers starts that fit between firings and before midnight', () => {
  expect(freeStarts(firings, 2, 3.25, now)).toEqual([16, 16.5, 17, 17.5, 18, 18.5, 19, 19.5, 20, 20.5])
  expect(freeStarts(firings, 3, 1.5, now)).toEqual([17])
  expect(freeStarts(firings, 4, 5, now)).toEqual([])
})

test('the headline and the gap sentence follow the schedule', () => {
  expect(headline(firings, now)).toBe('All four kilns are firing')
  expect(headline(firings.filter((f) => f.kiln === 2), now)).toBe('One kiln is firing')
  expect(headline([], now)).toBe('No kilns are firing')
  expect(nextGap(firings, now)).toBe('Kiln 2 is free from 3:45 pm for the rest of the day.')
  expect(nextGap(firings.filter((f) => f.kiln !== 2), now)).toBe('Kiln 2 is free now for the rest of the day.')
})

test('demo data agrees with itself', () => {
  expect(new Set(orders.map((o) => o.id)).size).toBe(148)
  expect(mix.reduce((sum, m) => sum + m.share, 0)).toBe(100)
  expect(clock(now)).toBe('2:24 pm')
})
