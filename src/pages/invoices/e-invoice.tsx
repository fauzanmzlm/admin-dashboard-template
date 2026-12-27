import { CheckCircleIcon, type Icon, ProhibitIcon, SpinnerGapIcon } from '@phosphor-icons/react'
import { renderSVG } from 'uqr'
import { buyerTin, cancel, canCancel, eInvoices, type EState, problems, seller, submit } from '@/demo/e-invoices'
import type { Invoice } from '@/demo/invoices'
import { useAccess } from '@/lib/access'
import { cx } from '@/lib/cx'
import { shortDate } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { ask } from '@/ui/center-alert'
import { toast } from '@/ui/toast'

const marks: Record<EState, [Icon, string, string]> = {
  Checking: [SpinnerGapIcon, 'text-ink-2 motion-safe:animate-spin', tr('The tax office is checking it')],
  Valid: [CheckCircleIcon, 'text-good', tr('Valid')],
  Cancelled: [ProhibitIcon, 'text-bad', tr('Cancelled')],
}

/** Beside the invoice: where it stands with the tax office, and what to do next. */
export function EInvoicePanel({ invoice: i }: { invoice: Invoice }) {
  const { can } = useAccess()
  const e = eInvoices.use()[i.id]
  const missing = problems(i)
  const [Mark, colour, words] = e ? marks[e.state] : []
  return (
    <section aria-labelledby="e-invoice" className="mb-8 border-b border-line pb-8">
      <h2 id="e-invoice">{tr('e-Invoice')}</h2>
      <p role="status" className="mt-2 flex items-center gap-1.5">{Mark && <Mark size={18} weight="fill" aria-hidden className={cx('shrink-0', colour)} />}{words ?? tr('Not sent to MyInvois yet')}</p>
      {!e && i.state === 'Draft' && !missing.length && <p className="mt-1 text-ink-2">{tr('It goes to the tax office when you send the invoice.')}</p>}
      {!e && missing.length > 0 && <ul className="mt-2 grid list-disc gap-1 ps-4 text-bad">{missing.map((m) => <li key={m}>{m}</li>)}</ul>}
      {!e && i.state !== 'Draft' && can('invoices', 'change') && <Button className="mt-4" disabled={missing.length > 0} onClick={() => submit(i.id)}>{tr('Send to MyInvois')}</Button>}
      {e?.state === 'Valid' && <p className="mt-1 text-ink-2">{canCancel(e) ? tr('Since {day}. You can cancel it for 72 hours.', { day: shortDate(e.day) }) : tr('Since {day}. To change it now, send a credit note.', { day: shortDate(e.day) })}</p>}
      {e && canCancel(e) && can('invoices', 'change') && (
        <Button
          look="secondary" className="mt-4"
          onClick={async () => {
            if (!(await ask(tr('Cancel this e-invoice?'), { detail: tr('The tax office marks it as cancelled, and you can’t undo that. Write a new invoice if the customer still has to pay.'), yes: tr('Cancel e-invoice'), no: tr('Keep it'), kind: 'warning', danger: true }))) return
            cancel(i.id)
            toast(tr('e-Invoice cancelled'))
          }}
        >
          {tr('Cancel e-invoice')}
        </Button>
      )}
    </section>
  )
}

/** On the invoice itself: the tax numbers of both sides. */
export const TaxNumbers = ({ of }: { of: 'seller' | string }) => {
  const rows = of === 'seller' ? [['TIN', seller.tin], [tr('SST number'), seller.sst], [tr('Company number'), seller.company]] : [['TIN', buyerTin(of) ?? tr('Not given')]]
  return <>{rows.map(([name, value]) => <span key={name} className="block text-[0.8125rem] text-ink-2">{name} {value}</span>)}</>
}

/** At the end of a valid invoice. The QR code opens it on the tax office's site, so the buyer can check it. */
export function Validated({ invoice }: { invoice: string }) {
  const e = eInvoices.use()[invoice]
  if (!e || e.state === 'Checking') return null
  return (
    <div className="mt-10 flex flex-wrap items-center gap-5 border-t border-line pt-6">
      {/* A demo address. MyInvois sends the real one back with the ID. */}
      <div role="img" aria-label={tr('QR code to check this e-invoice')} className={cx('size-24 shrink-0 bg-white [&_svg]:size-full', e.state === 'Cancelled' && 'opacity-15')} dangerouslySetInnerHTML={{ __html: renderSVG(`https://myinvois.example/${e.id}`, { border: 1 }) }} />
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-[560]">{e.state === 'Valid' ? tr('Checked by the tax office (LHDN)') : tr('This e-invoice was cancelled')}</p>
        <p className="text-ink-2">{tr('Valid since {day}', { day: shortDate(e.day) })}</p>
        <p className="mt-1 text-[0.8125rem] wrap-anywhere text-ink-2">{tr('ID {id}', { id: e.id })}</p>
      </div>
    </div>
  )
}
