import { tr } from '@/lib/i18n'

type Choice = { id: string; text: string }
type Base = {
  id: string
  /** What people are asked. */
  text: string
  points: number
  /** Shown with the result, so people learn from a wrong answer. */
  why?: string
  /** A picture above the question. */
  picture?: string
}
export type Question = Base &
  (
    | { kind: 'one'; choices: Choice[]; right: string }
    | { kind: 'many'; choices: Choice[]; right: string[] }
    | { kind: 'truth'; right: boolean }
    | { kind: 'number'; right: number; /** How far off still counts. */ off: number; unit: string }
    | { kind: 'short'; /** Every wording that counts. */ right: string[] }
    /** `choices` are kept in the right order. */
    | { kind: 'order'; choices: Choice[] }
    | { kind: 'match'; pairs: { id: string; left: string; right: string }[] }
    /** Marked by a person. `model` is what a good answer says. */
    | { kind: 'long'; model: string }
  )
export type Kind = Question['kind']
/** One answer. A list for `many` and `order`, and left to right pairs for `match`. */
export type Reply = string | string[] | boolean | Record<string, string>
export type Replies = Record<string, Reply | undefined>

export const kinds: Record<Kind, { name: string; group: string }> = {
  one: { name: tr('One right answer'), group: tr('Choose') },
  many: { name: tr('Several right answers'), group: tr('Choose') },
  truth: { name: tr('True or false'), group: tr('Choose') },
  short: { name: tr('A word or two'), group: tr('Write') },
  number: { name: tr('A number'), group: tr('Write') },
  long: { name: tr('A written answer'), group: tr('Write') },
  order: { name: tr('Put in order'), group: tr('Arrange') },
  match: { name: tr('Match pairs'), group: tr('Arrange') },
}

const list = (r?: Reply) => (Array.isArray(r) ? r : [])
const pairs = (r?: Reply) => (r && typeof r === 'object' && !Array.isArray(r) ? r : {})
/** Ignores capitals, accents, full stops and extra spaces. */
export const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[.,;!?]/g, '').replace(/\s+/g, ' ').trim()
export const readNumber = (typed: string) => {
  const text = typed.trim().replace(',', '.')
  return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : undefined
}

export function answered(q: Question, r?: Reply) {
  if (q.kind === 'truth') return typeof r === 'boolean'
  if (q.kind === 'match') return q.pairs.every((p) => pairs(r)[p.id])
  if (q.kind === 'many' || q.kind === 'order') return list(r).length > 0
  return typeof r === 'string' && r.trim() !== ''
}

/** The points for one answer, or nothing when a person has to decide. */
export function mark(q: Question, r?: Reply): number | undefined {
  if (!answered(q, r) && q.kind !== 'match') return 0
  const share = (part: number) => Math.round(q.points * Math.max(0, part) * 2) / 2
  switch (q.kind) {
    case 'one':
    case 'truth':
      return r === q.right ? q.points : 0
    case 'number': {
      const n = readNumber(String(r))
      return n !== undefined && Math.abs(n - q.right) <= q.off + 1e-9 ? q.points : 0
    }
    case 'short':
      return q.right.some((w) => plain(w) === plain(String(r))) ? q.points : 0
    // Each wrong tick cancels a right one, so ticking everything earns nothing.
    case 'many': {
      const good = list(r).filter((x) => q.right.includes(x)).length
      return share((good - (list(r).length - good)) / q.right.length)
    }
    case 'order':
      return share(q.choices.every((c, i) => list(r)[i] === c.id) ? 1 : 0)
    // The right side is stored as its text, so two pairs that share a word both count.
    case 'match':
      return share(q.pairs.filter((p) => pairs(r)[p.id] === p.right).length / q.pairs.length)
    case 'long':
      return undefined
  }
}

/** The points a try has now, and which questions still wait for a person. `given` holds the points people gave. */
export function score(questions: Question[], replies: Replies, given: Record<string, number> = {}) {
  const each = questions.map((q) => ({ q, points: given[q.id] ?? mark(q, replies[q.id]) }))
  const most = questions.reduce((sum, q) => sum + q.points, 0)
  const points = each.reduce((sum, e) => sum + (e.points ?? 0), 0)
  return { points, most, percent: most ? Math.round((points / most) * 100) : 0, waiting: each.filter((e) => e.points === undefined).map((e) => e.q) }
}

/** The same mix every time for the same seed, so a reload doesn't move the choices. */
export function shuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const next = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 2 ** 32
  }
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[out[i], out[j]] = [out[j] as T, out[i] as T]
  }
  return out
}
/** Mixed, and never already right. */
export function muddled<T>(items: T[], seed: string) {
  const mixed = shuffle(items, seed)
  return items.length > 1 && mixed.every((x, i) => x === items[i]) ? [...mixed.slice(1), mixed[0] as T] : mixed
}

/** What stops a question from being used. */
export function problems(q: Question): string[] {
  const found: string[] = []
  if (!q.text.trim()) found.push(tr('Write the question'))
  if (q.kind === 'one' || q.kind === 'many' || q.kind === 'order') {
    if (q.choices.filter((c) => c.text.trim()).length < 2) found.push(tr('Write at least two choices'))
    else if (q.choices.some((c) => !c.text.trim())) found.push(tr('Fill in or remove the empty choice'))
    else if (new Set(q.choices.map((c) => plain(c.text))).size < q.choices.length) found.push(tr('Two choices are the same'))
  }
  if (q.kind === 'one' && !q.choices.some((c) => c.id === q.right)) found.push(tr('Mark the right answer'))
  if (q.kind === 'many' && !q.choices.some((c) => q.right.includes(c.id))) found.push(tr('Mark at least one right answer'))
  if (q.kind === 'short' && !q.right.length) found.push(tr('Add an answer that counts'))
  if (q.kind === 'number' && Number.isNaN(q.right)) found.push(tr('Type the right number'))
  if (q.kind === 'match' && (q.pairs.length < 2 || q.pairs.some((p) => !p.left.trim() || !p.right.trim()))) found.push(tr('Fill in both sides of at least two pairs'))
  return found
}

/** An empty question of a kind. Keeps the words, points and choices when the kind changes. */
export function blankQuestion(kind: Kind, from?: Question): Question {
  const id = () => crypto.randomUUID()
  const base: Base = { id: from?.id ?? id(), text: from?.text ?? '', points: from?.points ?? 1, why: from?.why, picture: from?.picture }
  const choices = from && 'choices' in from ? from.choices : Array.from({ length: 3 }, () => ({ id: id(), text: '' }))
  const right = from?.kind === 'one' ? [from.right].filter(Boolean) : from?.kind === 'many' ? from.right : []
  switch (kind) {
    case 'one': return { ...base, kind, choices, right: right[0] ?? '' }
    case 'many': return { ...base, kind, choices, right }
    case 'truth': return { ...base, kind, right: true }
    case 'number': return { ...base, kind, right: Number.NaN, off: 0, unit: '' }
    case 'short': return { ...base, kind, right: [] }
    case 'order': return { ...base, kind, choices }
    case 'match': return { ...base, kind, pairs: Array.from({ length: 3 }, () => ({ id: id(), left: '', right: '' })) }
    case 'long': return { ...base, kind, model: '' }
  }
}
