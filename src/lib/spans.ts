import { addDays, daysBetween } from './dates'

export type Laid<T> = { item: T; lane: number; start: number; span: number; /** It began earlier, or goes on after these days. */ before: boolean; after: boolean }

/** Gives things that last a day or more a row, so none of them overlap. `days` follow each other. */
export function layDays<T extends { day: string; last?: string; allDay?: boolean; from?: number }>(items: T[], days: string[]): Laid<T>[] {
  const first = days[0] ?? ''
  const end = days.at(-1) ?? ''
  const taken: boolean[][] = []
  return items
    .filter((i) => i.day <= end && (i.last ?? i.day) >= first)
    .sort((a, b) => Number(!!b.allDay) - Number(!!a.allDay) || a.day.localeCompare(b.day) || (b.last ?? b.day).localeCompare(a.last ?? a.day) || (a.from ?? 0) - (b.from ?? 0))
    .map((item) => {
      const start = Math.max(0, daysBetween(first, item.day))
      const stop = Math.min(days.length - 1, daysBetween(first, item.last ?? item.day))
      const columns = Array.from({ length: stop - start + 1 }, (_, i) => start + i)
      let lane = 0
      while (columns.some((c) => taken[lane]?.[c])) lane++
      const row = (taken[lane] ??= [])
      for (const c of columns) row[c] = true
      return { item, lane, start, span: columns.length, before: item.day < first, after: (item.last ?? item.day) > end }
    })
}
export const daysFrom = (day: string, n: number) => Array.from({ length: n }, (_, i) => addDays(day, i))
