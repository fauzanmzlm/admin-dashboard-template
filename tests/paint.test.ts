import { expect, test } from 'vitest'
import { asBar, bins, byAmount, byChange, byRules, byTarget, rangeOf } from '../src/lib/paint'

const range = { low: 0, high: 100 }

test('a bigger number gets a stronger colour, and equal ones the same', () => {
  const paint = byAmount()
  const strength = (n: number) => Number(/ (\d+)%/.exec(paint.look(n, range, undefined).ground ?? '')?.[1])
  expect(strength(100)).toBeGreaterThan(strength(50))
  expect(strength(50)).toBeGreaterThan(strength(0))
  expect(byAmount({ to: 50 }).look(90, range, undefined)).toEqual(byAmount({ to: 50 }).look(50, range, undefined))
})

test('a target has a good side, and a plain middle', () => {
  const days = byTarget({ target: 5, close: 1, good: 'down' })
  expect(days.look(5.5, { low: 1, high: 9 }, undefined)).toEqual({})
  expect(days.look(9, { low: 1, high: 9 }, undefined)).toMatchObject({ mark: 'up', ground: expect.stringContaining('--bad') })
  expect(days.look(1, { low: 1, high: 9 }, undefined)).toMatchObject({ mark: 'down', ground: expect.stringContaining('--good') })
})

test('the first rule that fits wins, and quiet rules keep their words to themselves', () => {
  const rules = [{ under: 10, as: 'bad' as const, says: 'Empty' }, { under: 50, as: 'warn' as const, says: 'Low' }]
  expect(byRules(rules).look(5, range, undefined)).toMatchObject({ mark: 'bad', says: 'Empty' })
  expect(byRules(rules).look(20, range, undefined).says).toBe('Low')
  expect(byRules(rules).look(80, range, undefined)).toEqual({})
  expect(Object.keys(byRules(rules, { quiet: true }).look(5, range, undefined))).toEqual(['ground'])
})

test('bars for losses end where the others begin', () => {
  const span = { low: -25, high: 75 }
  expect(asBar().look(75, span, undefined).bar).toEqual({ at: 0.25, size: 0.75, loss: false })
  expect(asBar().look(-25, span, undefined).bar).toEqual({ at: 0, size: 0.25, loss: true })
  expect(asBar().look(0, { low: 0, high: 0 }, undefined).bar).toEqual({ at: 0, size: 0, loss: false })
})

test('a change is news only when it is big enough', () => {
  const paint = byChange<number>({ before: (was) => was, good: 'up', close: 2 })
  expect(paint.look(110, range, 100)).toMatchObject({ moved: { news: 'good' }, ground: expect.stringContaining('--good') })
  expect(paint.look(80, range, 100).moved?.news).toBe('bad')
  expect(paint.look(101, range, 100).moved?.news).toBeUndefined()
  expect(paint.look(5, range, 0)).toEqual({})
})

test('numbers are counted into equal steps', () => {
  expect(bins([0, 1, 9, 10], 10)).toEqual([1, 1, 0, 0, 0, 0, 0, 0, 0, 2])
  expect(bins([4, 4], 3)).toEqual([2, 0, 0])
  expect(rangeOf([3, -1, 8])).toEqual({ low: -1, high: 8 })
})
