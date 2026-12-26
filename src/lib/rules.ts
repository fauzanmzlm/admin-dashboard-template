import { tr } from '@/lib/i18n'
import { addDays } from './dates'
import type { Filter } from './filters'

/** One question about a column, such as "Total is at least 500". Plain data, so it can be saved or sent to a server. */
export type Test = 'has' | 'hasNot' | 'is' | 'isNot' | 'starts' | 'empty' | 'filled' | 'from' | 'to' | 'between' | 'last' | 'any' | 'none'
export type Rule = { id: string; column: string; test: Test; value?: string; to?: string; any?: string[] }
/** Rules that count together. A group can hold another group. */
export type RuleGroup = { id: string; match: 'all' | 'any'; rules: (Rule | RuleGroup)[] }
type Kind = Filter['kind']

export const tests: Record<Kind, [test: Test, words: string][]> = {
  words: [['has', 'contains'], ['hasNot', tr('doesn\'t contain')], ['is', 'is'], ['isNot', tr('is not')], ['starts', tr('starts with')], ['empty', tr('is empty')], ['filled', tr('is filled in')]],
  number: [['from', tr('is at least')], ['to', tr('is at most')], ['is', 'is'], ['isNot', tr('is not')], ['between', tr('is between')]],
  date: [['last', tr('is in the last')], ['from', tr('is on or after')], ['to', tr('is on or before')], ['is', tr('is on')], ['between', tr('is between')], ['empty', tr('is empty')], ['filled', tr('is filled in')]],
  choice: [['any', tr('is one of')], ['none', tr('is none of')]],
}

export const isGroup = (r: Rule | RuleGroup): r is RuleGroup => 'match' in r
export const newRule = (column: string, kind: Kind): Rule => ({ id: crypto.randomUUID(), column, test: tests[kind][0]?.[0] ?? 'has' })
export const newGroup = (rules: RuleGroup['rules'] = [], match: RuleGroup['match'] = 'all'): RuleGroup => ({ id: crypto.randomUUID(), match, rules })

/** Reads a number as people type it, such as 1,200 or RM500. */
const number = (typed = '') => (typed.trim() ? Number(typed.replace(/[\s,%RM]|RM/gi, '')) : Number.NaN)

/** Whether a rule has what it needs. Half-written rules are left out, so the table doesn't go empty while someone types. */
export function whole(r: Rule, kind: Kind) {
  if (r.test === 'empty' || r.test === 'filled') return true
  if (r.test === 'any' || r.test === 'none') return !!r.any?.length
  const good = (v?: string) => (kind === 'number' || r.test === 'last' ? !Number.isNaN(number(v)) : !!v?.trim())
  return good(r.value) && (r.test !== 'between' || good(r.to))
}

function answers(r: Rule, kind: Kind, value: string | number, today: string) {
  const text = String(value).trim().toLowerCase()
  if (r.test === 'empty') return !text
  if (r.test === 'filled') return !!text
  if (r.test === 'any') return !!r.any?.includes(String(value))
  if (r.test === 'none') return !r.any?.includes(String(value))
  const asked = (r.value ?? '').trim().toLowerCase()
  if (kind === 'words') return { has: text.includes(asked), hasNot: !text.includes(asked), is: text === asked, isNot: text !== asked, starts: text.startsWith(asked) }[r.test as 'has']
  // An empty cell has no number or date to compare.
  if (!text) return false
  if (r.test === 'last') return text > addDays(today, -number(r.value)) && text <= today
  const [v, a, b] = kind === 'number' ? [Number(value), number(r.value), number(r.to)] : [text, asked, r.to ?? '']
  if (r.test === 'is') return v === a
  if (r.test === 'isNot') return v !== a
  if (r.test === 'from') return v >= a
  if (r.test === 'to') return v <= a
  return a <= b ? v >= a && v <= b : v >= b && v <= a
}

export type Reader = { kind: (column: string) => Kind | undefined; value: (column: string) => string | number; today: string }

export function meets(group: RuleGroup, read: Reader): boolean {
  const results = group.rules.flatMap((r) => {
    if (isGroup(r)) return countRules(r, read.kind) ? [meets(r, read)] : []
    const kind = read.kind(r.column)
    return kind && whole(r, kind) ? [answers(r, kind, read.value(r.column), read.today)] : []
  })
  return !results.length || (group.match === 'all' ? results.every(Boolean) : results.some(Boolean))
}

/** How many finished rules there are. */
export const countRules = (group: RuleGroup | undefined, kind: Reader['kind']): number =>
  group?.rules.reduce((n, r) => {
    if (isGroup(r)) return n + countRules(r, kind)
    const k = kind(r.column)
    return n + (k && whole(r, k) ? 1 : 0)
  }, 0) ?? 0
