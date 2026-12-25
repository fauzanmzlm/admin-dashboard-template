import { addDays, daysBetween, weekday } from './dates'

/** What the rules below need to know about a task. */
export type Linked = {
  id: string
  /** The first and last day of the work. */
  from: string
  to: string
  /** Tasks that have to be finished first. */
  after: string[]
}

/** Everything that waits for a task, also further down the line. */
export function waitingOn(id: string, tasks: Linked[]) {
  const found = new Set<string>()
  const look = (one: string) => {
    for (const t of tasks) if (t.after.includes(one) && !found.has(t.id)) {
      found.add(t.id)
      look(t.id)
    }
  }
  look(id)
  return found
}

/** The tasks that this one can wait for. It leaves out those that wait for it, or neither could ever start. */
export function canWaitFor<T extends Linked>(id: string, tasks: T[]) {
  const behind = waitingOn(id, tasks)
  return tasks.filter((t) => t.id !== id && !behind.has(t.id))
}

/** The tasks it waits for that end on the day it starts or later. */
export const clashes = <T extends Linked>(task: Linked, tasks: T[]) => tasks.filter((t) => task.after.includes(t.id) && t.to >= task.from)

/** Puts a part of a list back in its new order, and leaves the rest where it was. For a board that shows only some cards. */
export function putBack<T extends { id: string }>(all: T[], part: T[]) {
  const here = new Set(all.map((t) => t.id))
  // One that was deleted in the meantime stays away.
  const left = part.filter((p) => here.has(p.id))
  const ids = new Set(left.map((p) => p.id))
  let next = 0
  return all.map((t) => (ids.has(t.id) ? (left[next++] as T) : t))
}

/** The days a plan has to show: whole weeks, with some room on both sides. */
export function span(tasks: Pick<Linked, 'from' | 'to'>[], today: string) {
  const first = tasks.reduce((d, t) => (t.from < d ? t.from : d), today)
  const last = tasks.reduce((d, t) => (t.to > d ? t.to : d), today)
  const from = addDays(first, -weekday(first) - 7)
  const to = addDays(last, 6 - weekday(last) + 14)
  return { from, days: daysBetween(from, to) + 1 }
}
