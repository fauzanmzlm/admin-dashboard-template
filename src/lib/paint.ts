import { tr } from './i18n'

export type Mark = 'good' | 'warn' | 'bad' | 'up' | 'down'
export type Range = { low: number; high: number }

/** What a cell gets on top of its own content. */
export type Look = {
  ground?: string
  mark?: Mark
  /** Read aloud with the mark, such as "Running low". */
  says?: string
  /** Where a bar starts and how long it is, from 0 to 1. */
  bar?: { at: number; size: number; loss: boolean }
  /** How much the number moved, from its earlier value. */
  moved?: { by: number; news?: 'good' | 'bad' }
}

/** One line of the key under the table. A `scale` runs from its first name to its last. */
export type KeyPart = { name: string; ground: string; mark?: Mark } | { scale: string[]; from: string; to: string }

export type Paint<T> = {
  look: (n: number, range: Range, row: T) => Look
  key?: (range: Range, write: (n: number) => string) => KeyPart[]
}

/** Every colour is mixed with the panel, so text stays easy to read in light and dark. */
export const wash = (colour: string, percent: number) => `color-mix(in oklab, ${colour} ${Math.round(percent)}%, var(--panel))`
const grounds = { good: wash('var(--good)', 14), warn: wash('var(--warn)', 16), bad: wash('var(--bad)', 14) }
const within = (n: number) => Math.min(1, Math.max(0, n))

/** The bigger the number, the stronger the colour. Give `from` and `to` when several columns share one scale. */
export function byAmount<T = unknown>({ colour = 'var(--chart-1)', from, to, skip }: { colour?: string; from?: number; to?: number; /** Rows to leave plain, such as an "everywhere else". */ skip?: (row: T) => boolean } = {}): Paint<T> {
  const shade = (share: number) => wash(colour, 4 + share * 36)
  return {
    look: (n, { low, high }, row) => {
      if (skip?.(row)) return {}
      const [a, b] = [from ?? low, to ?? high]
      return { ground: shade(b === a ? 1 : within((n - a) / (b - a))) }
    },
    key: ({ low, high }, write) => [{ scale: [0, 0.25, 0.5, 0.75, 1].map(shade), from: write(from ?? low), to: write(to ?? high) }],
  }
}

/** Green on the good side of a target and red on the other, stronger the further away. Nothing within `close` of it. */
export function byTarget({ target, close = 0, good = 'up' }: { target: number; close?: number; good?: 'up' | 'down' }): Paint<unknown> {
  const colourOf = (up: boolean) => ((good === 'up') === up ? 'var(--good)' : 'var(--bad)')
  return {
    look: (n, { low, high }) => {
      const gap = n - target
      if (!gap || Math.abs(gap) <= close) return {}
      const up = gap > 0
      const most = up ? high - target : target - low
      return { ground: wash(colourOf(up), 8 + within(Math.abs(gap) / most) * 18), mark: up ? 'up' : 'down', says: up ? tr('Above the target') : tr('Below the target') }
    },
    key: (_, write) => [
      { name: tr('Under {n}', { n: write(target - close) }), ground: wash(colourOf(false), 18), mark: 'down' },
      { name: tr('Over {n}', { n: write(target + close) }), ground: wash(colourOf(true), 18), mark: 'up' },
    ],
  }
}

export type Rule<T> = { as: 'good' | 'warn' | 'bad'; says: string } & ({ under: number } | { over: number } | { when: (row: T, n: number) => boolean })

/** The first rule that fits colours the cell. `quiet` leaves out the icon and the key, for when another column says it in words. */
export function byRules<T>(rules: Rule<T>[], { quiet }: { quiet?: boolean } = {}): Paint<T> {
  const fits = (r: Rule<T>, n: number, row: T) => ('under' in r ? n < r.under : 'over' in r ? n > r.over : r.when(row, n))
  return {
    look: (n, _, row) => {
      const rule = rules.find((r) => fits(r, n, row))
      return rule ? { ground: grounds[rule.as], ...(!quiet && { mark: rule.as, says: rule.says }) } : {}
    },
    ...(!quiet && { key: () => rules.map((r) => ({ name: r.says, ground: grounds[r.as], mark: r.as })) }),
  }
}

/** A bar that grows with the number. Numbers under zero go the other way. */
export function asBar({ most }: { most?: number } = {}): Paint<unknown> {
  return {
    look: (n, { low, high }) => {
      const [a, b] = [Math.min(0, low), Math.max(0, most ?? high)]
      const all = b - a || 1
      const zero = Math.abs(a) / all
      const size = within(Math.abs(n) / all)
      return { bar: { at: n < 0 ? zero - size : zero, size, loss: n < 0 } }
    },
  }
}

/** Writes how far the number moved under it, and colours the cell when that is good or bad news. */
export function byChange<T>({ before, good, close = 0 }: { before: (row: T) => number; good?: 'up' | 'down'; /** Moves up to this many percent get no colour. */ close?: number }): Paint<T> {
  return {
    look: (n, _, row) => {
      const was = before(row)
      if (!was) return {}
      const by = (n - was) / Math.abs(was)
      const news = good && Math.abs(by) * 100 > close ? ((by > 0) === (good === 'up') ? 'good' : 'bad') : undefined
      return { moved: { by, news }, ground: news && grounds[news] }
    },
    ...(good && { key: () => [
      { name: tr('Better than before'), ground: grounds.good },
      { name: tr('Worse than before'), ground: grounds.bad },
    ] }),
  }
}

export const rangeOf = (all: number[]): Range => all.reduce((r, n) => ({ low: Math.min(r.low, n), high: Math.max(r.high, n) }), { low: Infinity, high: -Infinity })

/** How many numbers fall in each of a few equal steps. */
export function bins(all: number[], steps = 10): number[] {
  const { low, high } = rangeOf(all)
  const out = Array.from({ length: steps }, () => 0)
  for (const n of all) {
    const i = high === low ? 0 : Math.min(steps - 1, Math.floor(((n - low) / (high - low)) * steps))
    out[i] = (out[i] ?? 0) + 1
  }
  return out
}
