import { CheckCircleIcon, ClockIcon, type Icon, PencilSimpleLineIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type Invoice, inWords, markPaid, remind, type Standing, standingOf } from '@/demo/invoices'
import { cx } from '@/lib/cx'
import { toast } from '@/ui/toast'

const marks: Record<Standing, [Icon, string]> = { Draft: [PencilSimpleLineIcon, 'text-ink-3'], Waiting: [ClockIcon, 'text-ink-2'], Late: [WarningCircleIcon, 'text-bad'], Paid: [CheckCircleIcon, 'text-good'] }
export function InvoiceMark({ invoice }: { invoice: Invoice }) {
  const standing = standingOf(invoice)
  const [Mark, colour] = marks[standing]
  return <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap', standing === 'Late' && 'text-bad')}><Mark size={16} weight="fill" aria-hidden className={colour} />{inWords(invoice)}</span>
}

const open = (list: Invoice[]) => list.filter((i) => i.state === 'Sent')
export function sendReminders(list: Invoice[]) {
  const who = open(list)
  if (!who.length) return toast('Nobody to remind', { detail: 'These are drafts, or already paid.' })
  remind(who.map((i) => i.id))
  toast(who.length === 1 ? `Reminder sent to ${who[0]?.customer}` : `${who.length} reminders sent`)
}
export function settle(list: Invoice[]) {
  const who = open(list)
  if (!who.length) return toast('Nothing to mark', { detail: 'These are drafts, or already paid.' })
  const undo = markPaid(who.map((i) => i.id))
  toast(who.length === 1 ? `Invoice ${who[0]?.id} is paid` : `${who.length} invoices are paid`, { undo })
}
