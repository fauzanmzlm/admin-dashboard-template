import { limit, type Talk, talks, use } from '@/demo/assistant'
import { today } from '@/demo/data'
import { me } from '@/brand'
import { ask, costOf, join, type Message, models } from '@/lib/assistant'

const running = new Map<string, AbortController>()
let made = 0
const fresh = () => `t${Date.now().toString(36)}${made++}`

export const edit = (id: string, next: (t: Talk) => Talk) => talks.set((all) => all.map((t) => (t.id === id ? next(t) : t)))
const editMessage = (id: string, message: string, next: (m: Message) => Message) => edit(id, (t) => ({ ...t, messages: t.messages.map((m) => (m.id === message ? next(m) : m)) }))

/** What this month has cost so far, in ringgit. */
export const spentIn = (month: string) => use.get().filter((u) => u.day.startsWith(month)).reduce((sum, u) => sum + costOf(models.find((m) => m.id === u.model), u), 0)
export const stopped = () => limit.get().stop && spentIn(today.slice(0, 7)) >= limit.get().most

/** Writes the answer into the conversation. It goes on while someone looks at another page. */
async function write(id: string, can: (area: string) => boolean) {
  const talk = talks.get().find((t) => t.id === id)
  if (!talk) return
  const answer: Message = { id: fresh(), who: 'assistant', text: '', state: 'writing', model: talk.model }
  edit(id, (t) => ({ ...t, messages: [...t.messages, answer] }))
  const control = new AbortController()
  running.set(id, control)
  const end = (state: Message['state']) => editMessage(id, answer.id, (m) => ({ ...m, state }))
  try {
    for await (const part of ask({ model: talk.model, messages: talk.messages.map(({ who, text }) => ({ who, text })) }, control.signal, can)) {
      if (control.signal.aborted) return end('stopped')
      editMessage(id, answer.id, (m) => join(m, part))
      if (part.kind === 'used') use.set((all) => [{ day: today, who: me.name, model: talk.model, questions: 1, read: part.read, wrote: part.wrote }, ...all])
    }
    end('done')
  } catch {
    end(control.signal.aborted ? 'stopped' : 'failed')
  } finally {
    if (running.get(id) === control) running.delete(id)
  }
}

export const stop = (id: string) => running.get(id)?.abort()

/** Starts a conversation, or carries on with one. Gives back its id. */
export function say(text: string, can: (area: string) => boolean, model: string, id?: string) {
  const message: Message = { id: fresh(), who: 'you', text, state: 'done' }
  const to = id ?? fresh()
  if (id) edit(id, (t) => ({ ...t, model, day: today, messages: [...t.messages, message] }))
  else talks.set((all) => [{ id: to, name: text.length > 42 ? `${text.slice(0, 40).trimEnd()}…` : text.replace(/[?.!]$/, ''), day: today, model, messages: [message] }, ...all])
  void write(to, can)
  return to
}
/** Answers once more. With `text`, the question changes first. Everything after it is replaced. */
export function again(id: string, question: string, can: (area: string) => boolean, text?: string) {
  stop(id)
  edit(id, (t) => { const at = t.messages.findIndex((m) => m.id === question); return { ...t, messages: t.messages.slice(0, at + 1).map((m) => (m.id === question && text ? { ...m, text } : m)) } })
  void write(id, can)
}
export const vote = (id: string, message: string, v: Message['vote']) => editMessage(id, message, (m) => ({ ...m, vote: m.vote === v ? undefined : v }))

export function erase(id: string) {
  stop(id)
  // An answer that was still being written can't go on when the conversation comes back.
  const before = talks.get().map((t) => ({ ...t, messages: t.messages.map((m) => (m.state === 'writing' ? { ...m, state: 'stopped' as const } : m)) }))
  talks.set((all) => all.filter((t) => t.id !== id))
  return () => talks.set((now) => before.flatMap((t) => (t.id === id ? [t] : now.filter((x) => x.id === t.id))).concat(now.filter((x) => !before.some((t) => t.id === x.id))))
}
