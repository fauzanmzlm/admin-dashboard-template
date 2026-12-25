import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import { customers } from './customers'
import { today } from './data'
import { type Invoice, invoices } from './invoices'

/**
 * Stands in for MyInvois, the e-invoice service of Malaysia's tax office (LHDN).
 * In a real app your server sends each invoice there, and saves the ID and the link that come back.
 */
export type EState = 'Checking' | 'Valid' | 'Cancelled'
export type EInvoice = { state: EState; id: string; day: string }

const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789'
/** Always the same ID for the same invoice, so the demo doesn't change on every visit. */
const idFor = (invoice: string) => {
  let n = Number(invoice.replace(/\D/g, '')) || 1
  return Array.from({ length: 26 }, () => letters[(n = (n * 48271) % 2147483647) % letters.length]).join('')
}

/** Our own numbers, printed on every invoice. */
export const seller = { tin: 'C00000000010', sst: 'A00-0000-00000000', company: '201701000000' }
/** People who buy for their home have a tax number that starts with IG. */
export const buyerTin = (customer: string) => {
  const at = customers.get().findIndex((c) => c.name === customer)
  if (at < 0) return
  return `${customers.get()[at]?.kind === 'Home' ? 'IG' : 'C'}000000${String(100 + at * 7).padStart(5, '0')}`
}

export const eInvoices = createStore<Record<string, EInvoice>>(
  Object.fromEntries(invoices.get().filter((i) => i.state !== 'Draft').map((i) => [i.id, { state: 'Valid', id: idFor(i.id), day: i.day }])),
)
const set = (invoice: string, next: EInvoice) => eInvoices.set((all) => ({ ...all, [invoice]: next }))

/** The answer takes a moment, just like the real one. */
export function submit(invoice: string) {
  const sent: EInvoice = { state: 'Checking', id: idFor(invoice), day: today }
  set(invoice, sent)
  setTimeout(() => set(invoice, { ...sent, state: 'Valid' }), 2500)
}
export const cancel = (invoice: string) => {
  const now = eInvoices.get()[invoice]
  if (now) set(invoice, { ...now, state: 'Cancelled' })
}
/** It can be cancelled for 72 hours after the tax office says it is valid. */
export const canCancel = (e: EInvoice) => e.state === 'Valid' && Date.parse(today) - Date.parse(e.day) < 3 * 864e5

/** What is missing before it can be sent, in words. */
export const problems = (i: Invoice) => [
  ...(buyerTin(i.customer) ? [] : [tr('The customer has no tax number (TIN)')]),
  ...(i.lines.length && i.lines.every((l) => l.what && l.pieces) ? [] : [tr('A line has no name or no pieces')]),
]
