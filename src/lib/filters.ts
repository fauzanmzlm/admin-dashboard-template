import { locale, tr } from '@/lib/i18n'
import { shortDate } from './dates'
import { count } from './format'

/** What someone asked a column for. Plain data, so it can be saved or sent to a server. */
export type Filter =
  | { kind: 'words'; words: string }
  | { kind: 'number'; from?: number; to?: number }
  | { kind: 'date'; from?: string; to?: string }
  | { kind: 'choice'; any: string[] }
export type Filters = Record<string, Filter>
type Value = string | number

/** Nothing asked is the same as no filter. */
export const tidy = (f: Filter): Filter | undefined => {
  if (f.kind === 'words') return f.words.trim() ? f : undefined
  if (f.kind === 'choice') return f.any.length ? f : undefined
  return f.from === undefined && f.to === undefined ? undefined : f
}

export function passes(value: Value, f: Filter) {
  if (f.kind === 'words') return f.words.trim().toLowerCase().split(/\s+/).every((w) => String(value).toLowerCase().includes(w))
  if (f.kind === 'choice') return f.any.includes(String(value))
  // An empty cell has no number or date to compare.
  if (value === '') return false
  if (f.kind === 'number') return (f.from === undefined || Number(value) >= f.from) && (f.to === undefined || Number(value) <= f.to)
  return (!f.from || String(value) >= f.from) && (!f.to || String(value) <= f.to)
}

/** Says a filter in words, such as "Amount: from RM100 to RM500". */
export function sayFilter(name: string, f: Filter, write: (v: Value) => string = (v) => (f.kind === 'date' ? shortDate(String(v)) : typeof v === 'number' ? count(v) : v)) {
  if (f.kind === 'words') return `${name}: ${f.words.trim()}`
  if (f.kind === 'choice') return `${name}: ${f.any.length > 2 ? tr('{n} chosen', { n: f.any.length }) : new Intl.ListFormat(locale, { type: 'disjunction' }).format(f.any.map((v) => tr(write(v))))}`
  const { from, to } = f
  return `${name}: ${from !== undefined && to !== undefined ? tr('{from} to {to}', { from: write(from), to: write(to) }) : from !== undefined ? tr('from {from}', { from: write(from) }) : tr('up to {to}', { to: write(to ?? '') })}`
}
