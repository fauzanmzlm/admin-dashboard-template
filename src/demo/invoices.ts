import { addDays, daysBetween } from '@/lib/dates'
import { country, tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import { customers, slug } from './customers'
import { orders, today } from './data'
import { type TileId, tiles } from './tiles'

export type Line = { id: string; tile?: TileId; what: string; where: string; pieces: number; price: number }
export type Invoice = {
  /** The number, such as 2026-0912. Drafts get theirs when they are sent. */
  id: string
  state: 'Draft' | 'Sent' | 'Paid'
  customer: string
  order?: string
  day: string
  /** How many days the customer has to pay. */
  days: number
  lines: Line[]
  delivery: number
  /** Percentages. */
  discount: number
  vat: number
  note: string
  paid?: string
  reminded: string[]
}

export const usual = tr('Handmade tiles vary a little in colour. Mix the boxes before you lay them.')
const people = new Map(customers.get().map((c) => [c.name, c]))
const home = tr(country.name)
/** Companies in other countries pay the VAT in their own country. */
export const vatFor = (customer: string) => {
  const c = customers.get().find((x) => x.name === customer)
  return !c || c.country === home || c.kind === 'Home' ? country.tax.usual : 0
}
export const invoiceFor = (order: string) => `2026-${String(Number(order) - 47297).padStart(4, '0')}`

const line = (id: string, tile: TileId, pieces: number, where = ''): Line => ({ id, tile, what: tiles[tile].name, where, pieces, price: tiles[tile].price })

export const invoices = createStore<Invoice[]>([
  { id: 'draft-2', state: 'Draft', customer: tr('Pousada da Ria'), day: today, days: 30, lines: [line('a', 'belem', 1800, tr('Breakfast room')), { id: 'b', what: tr('Sample box'), where: '', pieces: 1, price: 24 }], delivery: 120, discount: 5, vat: country.tax.usual, note: usual, reminded: [] },
  { id: 'draft-1', state: 'Draft', customer: tr('Studio Oduya'), day: '2026-12-22', days: 30, lines: [line('a', 'tejo', 240, tr('Bathroom'))], delivery: 0, discount: 0, vat: country.tax.usual, note: usual, reminded: [] },
  ...orders.map((o): Invoice => {
    const late = o.status === 'Payment late'
    const wait = 3 + (Number(o.id) % 19)
    const paid = addDays(o.placed, wait)
    return {
      id: invoiceFor(o.id), customer: o.customer, order: o.id, day: o.placed, days: late ? 0 : 30,
      state: o.status === 'Shipped' ? 'Paid' : 'Sent',
      lines: o.id === '48209' ? [line('a', 'rossio', 2175, tr('Lobby floor')), line('b', 'rossio', 725, tr('Stairs'))] : [line('a', o.tile, o.pieces)],
      delivery: o.id === '48209' ? 180 : people.get(o.customer)?.country === home ? 120 : 340,
      discount: 0, vat: vatFor(o.customer), note: usual,
      ...(o.status === 'Shipped' && { paid: paid > today ? today : paid }),
      reminded: late && o.id !== '48207' ? [addDays(o.placed, Math.min(7, daysBetween(o.placed, today)))] : [],
    }
  }),
])

/** Changes the invoices, and gives back a way to undo it. */
export function change(next: (all: Invoice[]) => Invoice[]) {
  const before = invoices.get()
  invoices.set(next)
  return () => invoices.set(() => before)
}

const cents = (n: number) => Math.round(n * 100) / 100
export const lineTotal = (l: Pick<Line, 'pieces' | 'price'>) => cents(l.pieces * l.price)
export function sums(i: Pick<Invoice, 'lines' | 'delivery' | 'discount' | 'vat'>) {
  const goods = cents(i.lines.reduce((sum, l) => sum + lineTotal(l), 0))
  const off = cents(goods * (i.discount / 100))
  const vat = cents((goods - off + i.delivery) * (i.vat / 100))
  return { goods, off, vat, total: cents(goods - off + i.delivery + vat) }
}

export const dueOn = (i: Invoice) => addDays(i.day, i.days)
export type Standing = 'Draft' | 'Waiting' | 'Late' | 'Paid'
export const standings: Standing[] = ['Late', 'Waiting', 'Draft', 'Paid']
export const standingOf = (i: Invoice): Standing => (i.state === 'Sent' ? (dueOn(i) < today ? 'Late' : 'Waiting') : i.state)
const days = (n: number) => (n === 1 ? tr('1 day') : tr('{n} days', { n }))
/** "12 days late", or "Due in 28 days". */
export function inWords(i: Invoice) {
  const left = daysBetween(today, dueOn(i))
  if (i.state !== 'Sent') return i.state === 'Draft' ? tr('Not sent yet') : tr('Paid')
  return left < 0 ? tr('{x} late', { x: days(-left) }) : left === 0 ? tr('Due today') : tr('Due in {left}', { left: days(left) })
}
export const nameOf = (i: Invoice) => (i.state === 'Draft' ? tr('Draft for {customer}', { customer: i.customer }) : tr('Invoice {id}', { id: i.id }))
export const customerPath = (name: string) => `/customers/${slug(name)}`

/** Sends a draft. This is when it gets its number. */
export function send(id: string) {
  const last = Math.max(...invoices.get().filter((i) => i.state !== 'Draft').map((i) => Number(i.id.slice(5))))
  const number = `2026-${String(last + 1).padStart(4, '0')}`
  change((all) => all.map((i) => (i.id === id ? { ...i, id: number, state: 'Sent' } : i)))
  return number
}
export const remind = (ids: string[]) => change((all) => all.map((i) => (ids.includes(i.id) ? { ...i, reminded: [...i.reminded, today] } : i)))
export const markPaid = (ids: string[]) => change((all) => all.map((i) => (ids.includes(i.id) ? { ...i, state: 'Paid', paid: today } : i)))
