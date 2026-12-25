import { expect, test } from 'vitest'
import { apart, spread, squares, ticks } from '../src/lib/chart-math'

test('scales use round numbers and hold both ends', () => {
  expect(ticks([0, 61000])).toEqual([0, 20000, 40000, 60000, 80000])
  expect(ticks([29.7, 38.4])).toEqual([28, 30, 32, 34, 36, 38, 40])
  expect(ticks([-12, 40])).toEqual([-20, 0, 20, 40])
  expect(ticks([5, 5])).toEqual([5, 6])
})

test('a box plot keeps unusual values apart', () => {
  expect(spread([1, 2, 3, 4, 5])).toEqual({ least: 1, low: 2, middle: 3, high: 4, most: 5, odd: [] })
  expect(spread([6, 7, 7, 8, 8, 8, 9, 9, 10, 30]).odd).toEqual([30])
  expect(spread([4])).toMatchObject({ least: 4, middle: 4, most: 4 })
})

test('tiles fill the box, and each has its share', () => {
  const values = [60, 60, 40, 30, 20, 20, 10]
  const tiles = squares(values, 600, 400)
  for (const [i, t] of tiles.entries()) {
    expect(t.w * t.h).toBeCloseTo((values[i]! / 240) * 600 * 400, 3)
    expect(t.x + t.w).toBeLessThanOrEqual(600.001)
    expect(t.y + t.h).toBeLessThanOrEqual(400.001)
  }
  expect(squares([], 100, 100)).toEqual([])
})

test('labels move apart and stay inside', () => {
  const out = apart([50, 52, 10, 99], 18, [0, 100])
  const sorted = out.toSorted((a, b) => a - b)
  for (const [i, y] of sorted.entries()) if (i) expect(y - sorted[i - 1]!).toBeGreaterThanOrEqual(18)
  expect(Math.max(...out)).toBeLessThanOrEqual(100)
  expect(out[2]).toBe(10)
})
