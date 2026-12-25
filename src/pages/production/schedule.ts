import type { Firing } from '@/demo/data'
import { clock } from '@/lib/format'
import { tr } from '@/lib/i18n'

export const OPENS = 6
export const CLOSES = 24
export const kilns = [1, 2, 3, 4]

export const clash = (list: Firing[], kiln: number, start: number, end: number) =>
  list.find((f) => f.kiln === kiln && start < f.end && end > f.start)

/** Half-hour starts, from now until closing, where a load of this length fits. */
export function freeStarts(list: Firing[], kiln: number, hours: number, now: number) {
  const starts: number[] = []
  for (let t = Math.ceil(now * 2) / 2; t + hours <= CLOSES; t += 0.5) if (!clash(list, kiln, t, t + hours)) starts.push(t)
  return starts
}

const words = [tr('No'), tr('One'), tr('Two'), tr('Three'), tr('Four')]

export function headline(list: Firing[], now: number) {
  const lit = list.filter((f) => f.start <= now && f.end > now).length
  if (lit === kilns.length) return tr('All four kilns are firing')
  return tr('{words} {x} firing', { words: words[lit], x: lit === 1 ? tr('kiln is') : tr('kilns are') })
}

/** The next free gap, in a sentence. */
export function nextGap(list: Firing[], now: number) {
  const gaps = kilns.map((kiln) => {
    let from = now
    for (const f of list.filter((x) => x.kiln === kiln).sort((a, b) => a.start - b.start)) if (f.start <= from && f.end > from) from = f.end
    const until = Math.min(CLOSES, ...list.filter((f) => f.kiln === kiln && f.start > from).map((f) => f.start))
    return { kiln, from, until }
  })
  const first = gaps.filter((g) => g.until - g.from >= 1).sort((a, b) => a.from - b.from)[0]
  if (!first) return tr('Every kiln is booked until midnight.')
  const start = first.from === now ? 'now' : tr('from {from}', { from: clock(first.from) })
  return tr('Kiln {kiln} is free {start} {x}.', { kiln: first.kiln, start, x: first.until === CLOSES ? tr('for the rest of the day') : tr('to {until}', { until: clock(first.until) }) })
}
