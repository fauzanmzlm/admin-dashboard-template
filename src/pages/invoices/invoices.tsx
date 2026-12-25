import { CheckIcon, PaperPlaneTiltIcon, PlusIcon, XIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { today } from '@/demo/data'
import { customerPath, dueOn, type Invoice, invoices, standingOf, sums } from '@/demo/invoices'
import { useAccess } from '@/lib/access'
import { day, money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import type { Range } from '@/ui/calendar'
import { Button, LinkButton } from '@/ui/button'
import { type Column, DataTable, type TableView } from '@/ui/data-table'
import { PeriodRange } from '@/ui/period-field'
import { TextLink } from '@/ui/text-link'
import { InvoiceMark, sendReminders, settle } from './parts'

const columns: Column<Invoice>[] = [
  { id: 'number', header: tr('Invoice'), width: 110, value: (i) => (i.state === 'Draft' ? tr('Draft') : i.id), cell: (i) => <TextLink alone to={`/invoices/${i.id}`}>{i.state === 'Draft' ? tr('Draft') : i.id}</TextLink> },
  { id: 'customer', header: tr('Customer'), width: 220, value: (i) => i.customer, cell: (i) => <TextLink alone quiet to={customerPath(i.customer)}>{i.customer}</TextLink>, filter: 'words' },
  { id: 'order', header: tr('Order'), width: 90, value: (i) => i.order ?? '', hidden: true },
  { id: 'day', header: tr('Date'), width: 90, value: (i) => i.day, cell: (i) => day(i.day) },
  { id: 'due', header: tr('To pay by'), width: 130, value: dueOn, cell: (i) => day(dueOn(i)), filter: 'date' },
  { id: 'state', header: tr('Status'), width: 150, value: (i) => (i.state === 'Sent' ? dueOn(i) : i.state), cell: (i) => <InvoiceMark invoice={i} />, filter: 'choice', filterBy: standingOf },
  { id: 'reminded', header: tr('Reminders'), width: 130, number: true, value: (i) => i.reminded.length, hidden: true, filter: 'number' },
  { id: 'total', header: tr('Amount'), width: 125, number: true, value: (i) => sums(i).total, cell: (i) => money(sums(i).total), sum: 'total', filter: 'number', write: (v) => money(Number(v)) },
]
const only = (...any: string[]) => ({ state: { kind: 'choice' as const, any } })
/** Kept while someone opens an invoice and comes back. Save it with their account on your server. */
const saved = createStore<TableView[]>([
  { name: tr('All'), fixed: true },
  { name: tr('Late'), fixed: true, filters: only('Late'), sort: { id: 'due' } },
  { name: tr('Waiting'), fixed: true, filters: only('Waiting') },
  { name: tr('Drafts'), fixed: true, filters: only('Draft') },
  { name: tr('Paid'), fixed: true, filters: only('Paid') },
  { name: tr('Large and unpaid'), filters: { ...only('Late', 'Waiting'), total: { kind: 'number', from: 10_000 } }, sort: { id: 'total', desc: true } },
])
const sum = (list: Invoice[]) => list.reduce((all, i) => all + sums(i).total, 0)

export function Invoices() {
  const all = invoices.use()
  const { can } = useAccess()
  const views = saved.use()
  const [when, setWhen] = useState<Range>({})
  const rows = when.from && when.to ? all.filter((i) => i.day >= (when.from ?? '') && i.day <= (when.to ?? '')) : all
  const [late, waiting] = [all.filter((i) => standingOf(i) === 'Late'), all.filter((i) => standingOf(i) === 'Waiting')]
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{tr('Invoices')}</h1>
          <p className="mt-1 text-ink-2">{late.length ? <><span className="text-bad">{tr('{late} is late', { late: money(sum(late)) })}</span>{tr(', and {waiting} is still to come.', { waiting: money(sum(waiting)) })}</> : <>{tr('Nothing is late. {waiting} is still to come.', { waiting: money(sum(waiting)) })}</>}</p>
        </div>
        {can('invoices', 'add') && <LinkButton to="/invoices/new"><PlusIcon aria-hidden />{tr('New invoice')}</LinkButton>}
      </div>
      <DataTable
        label={tr('Invoices')} rows={rows} columns={columns} getId={(i) => i.id} nameRow={(i) => (i.state === 'Draft' ? tr('the draft for {customer}', { customer: i.customer }) : tr('invoice {id}', { id: i.id }))}
        sort={{ id: 'day', desc: true }} pageSize={12} sizes={[12, 25, 50]} rules={{ today }} askExport search={tr('Number, customer or order')} choose file="invoices"
        views={views} onViews={(next) => saved.set(() => next)} tint={(i) => (standingOf(i) === 'Late' ? 'bad' : undefined)}
        empty={when.from ? tr('No invoices in these months.') : tr('No invoices here yet.')}
        filters={
          <>
            <PeriodRange hideLabel label={tr('Months')} unit="month" max={today} today={today} value={when} onChange={setWhen} className="w-64 max-sm:flex-1" />
            {when.from && <Button look="quiet" icon aria-label={tr('Show every month')} onClick={() => setWhen({})}><XIcon aria-hidden /></Button>}
          </>
        }
        actions={(picked, clear) => (
          <>
            <span className="text-ink-2">{money(sum(picked))}</span>
            {can('invoices', 'change') && <><Button look="secondary" onClick={() => { sendReminders(picked); clear() }}><PaperPlaneTiltIcon aria-hidden />{tr('Send reminder')}</Button>
            <Button look="secondary" onClick={() => { settle(picked); clear() }}><CheckIcon aria-hidden />{tr('Mark as paid')}</Button></>}
          </>
        )}
      />
    </>
  )
}
