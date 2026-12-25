import { locale, tr } from '@/lib/i18n'
import type { Message, Part, Question } from '@/lib/assistant'
import { addDays, daysBetween, monthName, weekday } from '@/lib/dates'
import { clock, count, day, money } from '@/lib/format'
import { calm } from '@/lib/motion'
import { createStore } from '@/lib/store'
import { customers, standing } from './customers'
import { firings, now, shipped, today } from './data'
import { dueOn, invoices, standingOf, sums } from './invoices'
import { levelOf, products, stockOf } from './products'
import { tiles } from './tiles'

export const starters = ['Who still has to pay us?', 'When is a kiln free today?', 'How did we do this year?', 'Which tiles are running out?']

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((done, stop) => {
    const over = () => { clearTimeout(timer); stop(new DOMException('Stopped', 'AbortError')) }
    if (signal.aborted) return stop(new DOMException('Stopped', 'AbortError'))
    const timer = setTimeout(() => { signal.removeEventListener('abort', over); done() }, ms)
    signal.addEventListener('abort', over, { once: true })
  })

type Reply = { needs?: string; what?: string; steps: string[]; text: string; extra?: Part[]; next?: string[] }
const list = (all: string[]) => new Intl.ListFormat(locale).format(all)

function late(): Reply {
  const all = invoices.get().filter((i) => standingOf(i) === 'Late').map((i) => ({ i, total: sums(i).total, days: daysBetween(dueOn(i), today) })).sort((a, b) => b.total - a.total)
  const top = all.slice(0, 5)
  const first = top[0]
  if (!first) return { needs: 'invoices', steps: ['Looked through the invoices'], text: 'Nobody is late. Every invoice is paid or still has time.' }
  return {
    needs: 'invoices', what: 'invoices', steps: ['Looked through the invoices', `Found ${all.length} that are late`],
    text: `**${all.length} invoices are late, worth ${money(all.reduce((s, x) => s + x.total, 0))} together.** The largest is from [${first.i.customer}](/invoices/${first.i.id}), at ${money(first.total)}.\n\nI would start with the ones below. They are the biggest, and a short call often works better than another email.`,
    extra: [
      { kind: 'table', table: { head: ['Customer', 'Amount', 'Days late'], numbers: [1, 2], rows: top.map((x) => [x.i.customer, money(x.total), String(x.days)]) } },
      ...top.slice(0, 3).map((x): Part => ({ kind: 'source', source: { name: `Invoice ${x.i.id}`, about: x.i.customer, to: `/invoices/${x.i.id}` } })),
    ],
    next: [`Write a reminder to ${first.i.customer}`, `Tell me about ${first.i.customer}`],
  }
}

function kiln(): Reply {
  const free = [1, 2, 3, 4].map((n) => {
    const own = firings.filter((f) => f.kiln === n).sort((a, b) => a.start - b.start)
    const busy = own.find((f) => f.start <= now && now < f.end)
    const from = busy?.end ?? now
    return { n, from, until: own.find((f) => f.start >= from)?.start, tile: busy?.tile }
  }).sort((a, b) => a.from - b.from)
  const line = (k: (typeof free)[number]) => `- **Kiln ${k.n}** is free from ${clock(k.from)}${k.until ? ` until ${clock(k.until)}` : ''}${k.tile ? `, after ${tiles[k.tile].name}` : ''}`
  const [first] = free
  return {
    steps: ['Looked at today’s firings'],
    text: `**Kiln ${first?.n} is the first one free**${(first?.from ?? 0) <= now ? ', and nothing is in it now.' : `, at ${clock(first?.from ?? 0)}.`}\n\n${free.map(line).join('\n')}\n\nTejo leaf needs ${String(tiles.tejo.hours).replace('.25', '¼').replace('.5', '½')} hours, so check the finish time before you start one this late.`,
    extra: [{ kind: 'source', source: { name: 'Production dashboard', about: 'Firings today', to: '/' } }],
    next: ['Which tiles are running out?'],
  }
}

function year(): Reply {
  const [total, before] = [shipped.reduce((s, m) => s + m.tiles, 0), shipped.reduce((s, m) => s + m.before, 0)]
  const best = shipped.reduce((a, b) => (b.tiles > a.tiles ? b : a))
  const full = (month: string) => monthName(`2026-${String(shipped.findIndex((m) => m.month === month) + 1).padStart(2, '0')}-01`).split(' ')[0]
  const low = shipped.reduce((a, b) => (b.tiles < a.tiles ? b : a))
  return {
    needs: 'sales', what: 'sales', steps: ['Added up what left the workshop each month', 'Compared it with 2025'],
    text: `**You shipped ${count(total)} tiles in 2026, ${Math.round((total / before - 1) * 100)}% more than in 2025.**\n\nThe best month was ${full(best.month)}, with ${count(best.tiles)}. The quietest was ${full(low.month)}, with ${count(low.tiles)}. The last week of the year is still to come.`,
    extra: [{ kind: 'chart', chart: { label: 'Tiles shipped in 2026', name: 'Tiles', rows: shipped.map((m) => ({ x: m.month, value: m.tiles })) } }, { kind: 'source', source: { name: 'Sales dashboard', to: '/sales' } }],
    next: ['Who still has to pay us?', 'Which tiles are running out?'],
  }
}

function stock(): Reply {
  const all = products.get().filter((p) => p.state !== 'Draft' && levelOf(p) !== 'In stock').sort((a, b) => stockOf(a) - stockOf(b))
  const out = all.filter((p) => stockOf(p) === 0)
  return {
    needs: 'products', what: 'products', steps: ['Counted the stock of every product'],
    text: all.length ? `**${all.length} tiles need another firing soon.**${out.length ? ` ${list(out.map((p) => p.name))} ${out.length === 1 ? 'is' : 'are'} already sold out.` : ''}\n\nThese have the least left:` : 'Everything is in stock.',
    extra: [
      { kind: 'table', table: { head: ['Tile', 'Pieces left'], numbers: [1], rows: all.slice(0, 6).map((p) => [p.name, count(stockOf(p))]) } },
      ...all.slice(0, 2).map((p): Part => ({ kind: 'source', source: { name: p.name, about: levelOf(p), to: `/products/${p.id}` } })),
    ],
    next: ['When is a kiln free today?'],
  }
}

function customer(name: string): Reply {
  const c = customers.get().find((x) => x.name === name)
  if (!c) return unknown()
  const s = standing(name)
  return {
    needs: 'customers', what: 'customers', steps: [`Read the page of ${name}`],
    text: `**${name}** is ${/^[AEIOU]/.test(c.kind) ? 'an' : 'a'} ${c.kind.toLowerCase()} in ${c.city}, and ${c.owner} looks after them.\n\n- ${s.orders} ${s.orders === 1 ? 'order' : 'orders'}, worth ${money(s.spent)}\n- ${s.last ? `The last one was on ${day(s.last)}` : 'No orders yet'}\n- ${s.late ? `${money(s.late)} is late` : 'Nothing is late'}${s.favourite ? `\n- They buy ${tiles[s.favourite].name} most` : ''}${c.notes[0] ? `\n\nThe latest note says: “${c.notes[0].text}”` : ''}`,
    extra: [{ kind: 'source', source: { name, about: c.city, to: `/customers/${c.id}` } }],
    next: s.late ? [`Write a reminder to ${name}`] : ['Who still has to pay us?'],
  }
}

function reminder(name: string): Reply {
  const c = customers.get().find((x) => x.name === name)
  const all = invoices.get().filter((i) => i.customer === name && standingOf(i) === 'Late')
  const one = all[0]
  if (!c || !one) return { needs: 'invoices', what: 'invoices', steps: [`Looked for late invoices from ${name}`], text: `${name} has no late invoices, so there is nothing to remind them of.`, next: ['Who still has to pay us?'] }
  return {
    needs: 'invoices', what: 'invoices', steps: [`Read the late invoices from ${name}`],
    text: `Here is a friendly one. Change what you like before you send it.\n\n> Dear ${c.contact.split(' ')[0]},\n>\n> Invoice ${one.id} for ${money(sums(one).total)} was due on ${day(dueOn(one))}, and we haven't seen the payment yet. Could you check it for us?\n>\n> If you have paid in the last few days, please ignore this.\n>\n> Kind regards,\n> Inês Matos`,
    extra: [{ kind: 'source', source: { name: `Invoice ${one.id}`, about: name, to: `/invoices/${one.id}` } }, { kind: 'source', source: { name: `Write to ${name}`, about: 'Mail', to: `/mail/drafts?to=${encodeURIComponent(c.email)}` } }],
    next: [`Tell me about ${name}`],
  }
}

const unknown = (): Reply => ({
  steps: [],
  text: 'I am an example, so I only know a few things about this workshop: late invoices, kilns, stock, customers and how the year went.\n\nConnect your own AI, and it can answer anything you let it see.',
  next: starters.slice(0, 3),
})

/** Finds what a question is about. A real AI does this by itself. */
export function replyTo(question: string): Reply {
  const q = question.toLowerCase()
  const named = customers.get().find((c) => q.includes(c.name.toLowerCase()))?.name
  if (named) return /remind|write|email|letter/.test(q) ? reminder(named) : customer(named)
  if (/pay|paid|owe|late|invoice|overdue/.test(q)) return late()
  if (/kiln|firing|\bfire\b/.test(q)) return kiln()
  if (/running|stock|sold out|left\b|short of/.test(q)) return stock()
  if (/year|month|sold|sales|shipped|doing/.test(q)) return year()
  return unknown()
}

export async function* answer({ messages, model }: Question, signal: AbortSignal, can: (area: string) => boolean): AsyncGenerator<Part> {
  let reply = replyTo(messages.at(-1)?.text ?? '')
  if (reply.needs && !can(reply.needs)) reply = { steps: [], text: `Your role can't see ${reply.what ?? 'this'}, so I can't look at it for you either. An owner can change that.` }
  const slow = model === 'careful' ? 1.7 : 1
  await wait(300, signal)
  for (const text of reply.steps) {
    yield { kind: 'step', text }
    await wait(450 * slow, signal)
  }
  const words = reply.text.split(/(?<=\s)/)
  for (const text of calm() ? [reply.text] : words) {
    yield { kind: 'text', text }
    await wait(28 * slow, signal)
  }
  yield* reply.extra ?? []
  if (reply.next) yield { kind: 'next', questions: reply.next }
  // About four letters to a token, plus what it had to read to find out.
  const letters = messages.reduce((n, m) => n + m.text.length, 0)
  yield { kind: 'used', read: 1800 + reply.steps.length * 2600 + Math.round(letters / 4), wrote: Math.round(reply.text.length / 4) }
}

export type Talk = { id: string; name: string; day: string; pinned?: boolean; model: string; messages: Message[] }
/** An earlier question, answered the same way a new one would be. */
function past(id: string, name: string, ago: number, question: string, more: Partial<Talk> = {}): Talk {
  const reply = replyTo(question)
  const start: Message = { id: `${id}-b`, who: 'assistant', state: 'done', model: more.model ?? 'quick', text: reply.text, steps: reply.steps, next: reply.next }
  const filled = (reply.extra ?? []).reduce<Message>((m, p) => (p.kind === 'table' ? { ...m, table: p.table } : p.kind === 'chart' ? { ...m, chart: p.chart } : p.kind === 'source' ? { ...m, sources: [...(m.sources ?? []), p.source] } : m), start)
  return { id, name, day: addDays(today, -ago), model: 'quick', messages: [{ id: `${id}-a`, who: 'you', state: 'done', text: question }, filled], ...more }
}
export const talks = createStore<Talk[]>([
  past('late', 'Who still has to pay', 0, 'Who still has to pay us?', { pinned: true }),
  past('year', 'How 2026 went', 0, 'How did we do this year?', { model: 'careful' }),
  past('stock', 'Tiles running out', 2, 'Which tiles are running out?'),
  past('brisa', tr('About Hotel Brisa'), 5, tr('Tell me about Hotel Brisa')),
  past('kiln', 'A free kiln', 12, 'When is a kiln free today?'),
])

/** One person's questions to one model on one day. */
export type Use = { day: string; who: string; model: string; questions: number; read: number; wrote: number }
const askers = [[tr('Inês Matos'), 7], [tr('Marta Sá'), 9], [tr('Teresa Quintela'), 5], [tr('Joost van Rijn'), 3], [tr('Rui Teles'), 2]] as const
export const use = createStore<Use[]>(
  Array.from({ length: 90 }, (_, back) => {
    const date = addDays(today, -back)
    const rest = weekday(date) > 4 ? 0.2 : 1
    return askers.flatMap(([who, often], i) => {
      const all = Math.round(often * rest * (1.25 - back / 140) * (0.6 + ((back * 13 + i * 29) % 17) / 20))
      const careful = Math.round(all * (0.18 + ((back * 7 + i * 5) % 9) / 50))
      return [{ model: 'quick', n: all - careful }, { model: 'careful', n: careful }].filter((x) => x.n > 0).map(({ model, n }): Use => ({ day: date, who, model, questions: n, read: n * (5200 + ((back * 311 + i * 97) % 2400)), wrote: n * (240 + ((back * 53 + i * 31) % 260)) }))
    })
  }).flat(),
)
/** The most to spend in a month, in euros, and whether to stop there. */
export const limit = createStore({ most: 20, stop: false })
