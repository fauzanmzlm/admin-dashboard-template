import { answer as demo } from '@/demo/assistant'
import { tr } from '@/lib/i18n'
import { connected, stream } from './api'

/** A model people can choose. The names are yours, so you can change what is behind them. Prices are in ringgit for a million tokens. */
export type Model = { id: string; name: string; about: string; read: number; write: number }
export const models: Model[] = [
  { id: 'quick', name: tr('Quick'), about: tr('For everyday questions'), read: 0.9, write: 4.5 },
  { id: 'careful', name: tr('Careful'), about: tr('Takes longer, for harder questions'), read: 4.6, write: 23 },
]

export type Source = { name: string; about?: string; to: string }
export type Grid = { head: string[]; rows: string[][]; /** Which columns hold numbers, counted from 0. */ numbers?: number[] }
export type Bars = { label: string; name: string; rows: { x: string; value: number }[] }
/** An answer arrives as these pieces, in any order. Your server sends each as JSON on its own line. */
export type Part =
  | { kind: 'step'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'table'; table: Grid }
  | { kind: 'chart'; chart: Bars }
  | { kind: 'source'; source: Source }
  | { kind: 'next'; questions: string[] }
  | { kind: 'used'; read: number; wrote: number }

export type Message = {
  id: string
  who: 'you' | 'assistant'
  text: string
  state: 'writing' | 'done' | 'stopped' | 'failed'
  model?: string
  steps?: string[]
  table?: Grid
  chart?: Bars
  sources?: Source[]
  next?: string[]
  used?: { read: number; wrote: number }
  vote?: 'good' | 'bad'
}

/** Adds the next piece to an answer. */
export function join(m: Message, part: Part): Message {
  switch (part.kind) {
    case 'step': return { ...m, steps: [...(m.steps ?? []), part.text] }
    case 'text': return { ...m, text: m.text + part.text }
    case 'table': return { ...m, table: part.table }
    case 'chart': return { ...m, chart: part.chart }
    case 'source': return m.sources?.some((s) => s.to === part.source.to) ? m : { ...m, sources: [...(m.sources ?? []), part.source] }
    case 'next': return { ...m, next: part.questions }
    case 'used': return { ...m, used: { read: part.read, wrote: part.wrote } }
    // A newer server may send something this version doesn't know.
    default: return m
  }
}

/** Half-written Markdown looks broken for a moment. This closes bold text and holds back a link until it is whole. */
export function settle(text: string) {
  const whole = text.replace(/\[[^\]\n]*(\]\([^)\n]*)?$/, '').replace(/(?<!\*)\*$/, '')
  const last = whole.slice(whole.lastIndexOf('\n') + 1)
  if ((last.match(/\*\*/g)?.length ?? 0) % 2 === 0) return whole
  return whole.endsWith('**') ? whole.slice(0, -2) : `${whole.trimEnd()}**`
}

/** What an answer cost, in ringgit. */
export const costOf = (model: Model | undefined, used: { read: number; wrote: number }) => (model ? (used.read * model.read + used.wrote * model.write) / 1e6 : 0)

export type Question = { model: string; messages: Pick<Message, 'who' | 'text'>[] }
/**
 * The only place that talks to the AI. Your server keeps the secret key, checks what this person may see,
 * calls the AI company you chose, and passes the answer on. Without a server, the demo answers.
 */
export const ask = (question: Question, signal: AbortSignal, can: (area: string) => boolean): AsyncGenerator<Part> =>
  connected() ? stream<Part>('/assistant', question, signal) : demo(question, signal, can)
