import { expect, test } from 'vitest'
import { tasks } from '../src/demo/projects'
import { canWaitFor, clashes, putBack, span, waitingOn } from '../src/lib/projects'

const t = (id: string, from: string, to: string, ...after: string[]) => ({ id, from, to, after })
const plan = [t('a', '2026-12-01', '2026-12-04'), t('b', '2026-12-05', '2026-12-08', 'a'), t('c', '2026-12-08', '2026-12-10', 'b'), t('d', '2026-12-01', '2026-12-02')]

test('finds everything that waits for a task, also in a loop', () => {
  expect([...waitingOn('a', plan)]).toEqual(['b', 'c'])
  expect([...waitingOn('d', plan)]).toEqual([])
  expect([...waitingOn('x', [t('x', '', '', 'y'), t('y', '', '', 'x')])].sort()).toEqual(['x', 'y'])
})
test('a task can’t wait for itself or for what waits for it', () => {
  expect(canWaitFor('a', plan).map((x) => x.id)).toEqual(['d'])
  expect(canWaitFor('c', plan).map((x) => x.id)).toEqual(['a', 'b', 'd'])
})
test('starting on the day another ends is too early', () => {
  expect(clashes(plan[2]!, plan).map((x) => x.id)).toEqual(['b'])
  expect(clashes(plan[1]!, plan)).toEqual([])
})
test('a filtered board changes only the order of what it shows', () => {
  const all = ['1', '2', '3', '4', '5'].map((id) => ({ id }))
  expect(putBack(all, [{ id: '5' }, { id: '2' }]).map((x) => x.id)).toEqual(['1', '5', '3', '4', '2'])
  expect(putBack(all, [{ id: 'gone' }, { id: '3' }]).map((x) => x.id)).toEqual(['1', '2', '3', '4', '5'])
})
test('the calendar holds whole weeks and today', () => {
  const { from, days } = span([t('a', '2026-12-10', '2026-12-16')], '2026-12-24')
  expect(from).toBe('2026-11-30')
  expect(days % 7).toBe(0)
  expect(span([], '2026-12-24').days).toBe(28)
})
test('the demo tasks point at tasks that exist', () => {
  const all = tasks.get()
  const ids = new Set(all.map((x) => x.id))
  expect(ids.size).toBe(all.length)
  for (const x of all) {
    expect(x.to >= x.from, x.id).toBe(true)
    for (const a of x.after) expect(ids.has(a), `${x.id} ${a}`).toBe(true)
  }
})
