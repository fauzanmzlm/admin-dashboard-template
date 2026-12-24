import { type CalendarEvent, calendars, events as demo } from '@/demo/calendar'
import { addDays, addMonths, daysBetween, weekday } from '@/lib/dates'
import { createStore } from '@/lib/store'
import type { Plan } from '@/ui/week'

/** Every change to the calendar goes through `change`, so this is the place to call your server. */
export const events = createStore<CalendarEvent[]>(demo)

/** Runs a change, and returns a way to take back only what it touched. */
export function change(next: (all: CalendarEvent[]) => CalendarEvent[]) {
  const before = new Map(events.get().map((e) => [e.id, e]))
  events.set(next)
  const after = new Map(events.get().map((e) => [e.id, e]))
  const touched = new Set([...before.keys(), ...after.keys()].filter((id) => before.get(id) !== after.get(id)))
  return () => events.set((all) => [...all.filter((e) => !touched.has(e.id)), ...[...touched].flatMap((id) => before.get(id) ?? [])])
}
let count = 0
export const newId = () => `event${++count}`

/** One day on which an event happens. */
export type Happening = Plan & { event: CalendarEvent }
const colourOf = (e: CalendarEvent) => calendars.find((c) => c.id === e.calendar)?.colour
const happening = (event: CalendarEvent, day: string): Happening => ({
  id: `${event.id}@${day}`, event, title: event.title, colour: colourOf(event), day, allDay: event.from === undefined,
  last: event.last && addDays(day, daysBetween(event.day, event.last)), from: event.from ?? 0, to: event.to ?? 24,
})

/** The days an event falls on between two days, with its repeats. */
export function daysOf(e: CalendarEvent, from: string, to: string): string[] {
  const long = e.last ? daysBetween(e.day, e.last) : 0
  const start = addDays(from, -long)
  const end = e.ends && e.ends < to ? e.ends : to
  if (!e.repeat) return e.day >= start && e.day <= to ? [e.day] : []
  const gap = Math.max(0, daysBetween(e.day, start))
  const [skip, at]: [number, (i: number) => string] =
    e.repeat === 'weekly' ? [Math.floor(gap / 7), (i) => addDays(e.day, i * 7)]
    // A little early, because months differ in length.
    : e.repeat === 'monthly' ? [Math.max(0, Math.floor(gap / 31) - 1), (i) => addMonths(e.day, i)]
    : e.repeat === 'yearly' ? [Math.max(0, Math.floor(gap / 366) - 1), (i) => addMonths(e.day, i * 12)]
    : [gap, (i) => addDays(e.day, i)]
  const days: string[] = []
  for (let i = skip; ; i++) {
    const day = at(i)
    if (day > end) return days
    if (day >= start && !e.skip?.includes(day) && (e.repeat !== 'workdays' || weekday(day) < 5)) days.push(day)
  }
}
export const between = (all: CalendarEvent[], from: string, to: string) =>
  all.flatMap((e) => daysOf(e, from, to).map((d) => happening(e, d))).sort((a, b) => a.day.localeCompare(b.day) || Number(!!b.allDay) - Number(!!a.allDay) || a.from - b.from)

export type Scope = 'one' | 'later' | 'all'
/** Changes one day of a repeating event, that day and later ones, or all of them. */
export function apply(all: CalendarEvent[], id: string, day: string, scope: Scope, next: Partial<CalendarEvent>): CalendarEvent[] {
  const e = all.find((x) => x.id === id)
  if (!e) return all
  const shift = next.day ? daysBetween(day, next.day) : 0
  if (!e.repeat) return all.map((x) => (x.id === id ? { ...x, ...next } : x))
  if (scope === 'all' || (scope === 'later' && day === e.day)) {
    const moved = addDays(e.day, shift)
    const last = 'last' in next ? next.last && next.day && addDays(moved, daysBetween(next.day, next.last)) : e.last && addDays(e.last, shift)
    return all.map((x) => (x.id === id ? { ...x, ...next, day: moved, last, skip: x.skip?.map((s) => addDays(s, shift)) } : x))
  }
  const own = { ...e, day, last: e.last && addDays(day, daysBetween(e.day, e.last)), skip: undefined }
  if (scope === 'one') return [...all.map((x) => (x.id === id ? { ...x, skip: [...(x.skip ?? []), day] } : x)), { ...own, ...next, repeat: undefined, ends: undefined, id: newId() }]
  return [...all.map((x) => (x.id === id ? { ...x, ends: addDays(day, -1) } : x)), { ...own, skip: e.skip?.filter((s) => s > day).map((s) => addDays(s, shift)), ...next, id: newId() }]
}
export function remove(all: CalendarEvent[], id: string, day: string, scope: Scope): CalendarEvent[] {
  const e = all.find((x) => x.id === id)
  if (!e?.repeat || scope === 'all' || (scope === 'later' && day === e.day)) return all.filter((x) => x.id !== id)
  return all.map((x) => (x.id === id ? (scope === 'one' ? { ...x, skip: [...(x.skip ?? []), day] } : { ...x, ends: addDays(day, -1) }) : x))
}

/** Who is already somewhere else at that time. */
export function busy(all: CalendarEvent[], e: Pick<CalendarEvent, 'day' | 'from' | 'to' | 'people'> & { id?: string }) {
  const { from, to } = e
  if (from === undefined || to === undefined) return
  for (const h of between(all, e.day, e.day)) {
    const who = h.event.id !== e.id && h.from < to && h.to > from && h.event.people.find((p) => e.people.includes(p))
    if (who) return { who, title: h.title }
  }
}
