import { ChatCircleIcon, EnvelopeSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { chats } from '@/demo/chats'
import { customers, type Note, ordersOf, standing } from '@/demo/customers'
import type { Order } from '@/demo/data'
import { Floor } from '@/demo/floor'
import { dueOn, type Invoice, invoiceFor, invoices, sums } from '@/demo/invoices'
import { type Product, products, stockOf } from '@/demo/products'
import { StatusMark } from '@/demo/status'
import { Tile, tiles } from '@/demo/tiles'
import { useAccess } from '@/lib/access'
import { shortDate } from '@/lib/dates'
import { count, day, money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { useInLink } from '@/lib/kept'
import { Avatar } from '@/ui/avatar'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Details } from '@/ui/details'
import { TextArea } from '@/ui/field'
import { RelatedList } from '@/ui/related-list'
import { Section } from '@/ui/section'
import { Tabs } from '@/ui/tabs'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'
import { InvoiceMark } from '../invoices/parts'
import { Picture, StockMark } from '../products/parts'

const columns: Column<Order>[] = [
  { id: 'order', header: tr('Order'), width: 90, value: (o) => o.id, cell: (o) => <TextLink alone to={`/invoices/${invoiceFor(o.id)}`}>{o.id}</TextLink> },
  { id: 'tile', header: tr('Tile'), width: 160, value: (o) => tiles[o.tile].name, cell: (o) => <span className="flex items-center gap-2.5"><Tile id={o.tile} size={24} className="rounded-sm" />{tiles[o.tile].name}</span> },
  { id: 'placed', header: tr('Placed'), width: 90, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: tr('Pieces'), width: 90, number: true, value: (o) => o.pieces, cell: (o) => count(o.pieces) },
  { id: 'total', header: tr('Total'), width: 100, number: true, value: (o) => o.total, cell: (o) => money(o.total) },
  { id: 'status', header: tr('Status'), width: 140, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
]
const bills: Column<Invoice>[] = [
  { id: 'number', header: tr('Invoice'), width: 110, value: (i) => (i.state === 'Draft' ? tr('Draft') : i.id), cell: (i) => <TextLink alone to={`/invoices/${i.id}`}>{i.state === 'Draft' ? tr('Draft') : i.id}</TextLink> },
  { id: 'day', header: tr('Date'), width: 90, value: (i) => i.day, cell: (i) => day(i.day) },
  { id: 'state', header: tr('Status'), width: 150, value: dueOn, cell: (i) => <InvoiceMark invoice={i} /> },
  { id: 'total', header: tr('Amount'), width: 110, number: true, value: (i) => sums(i).total, cell: (i) => money(sums(i).total) },
]
const samples: Column<Product>[] = [
  { id: 'name', header: tr('Tile'), width: 220, value: (p) => p.name, cell: (p) => <span className="flex items-center gap-3"><Picture product={p} across={1} className="size-9 shrink-0 rounded-md ring-1 ring-line" /><TextLink alone to={`/products/${p.id}`} className="truncate">{p.name}</TextLink></span> },
  { id: 'stock', header: tr('Pieces'), width: 90, number: true, value: stockOf },
  { id: 'level', header: tr('Stock'), width: 130, value: stockOf, cell: (p) => <StockMark product={p} /> },
]
const views = ['orders', 'invoices', 'samples'] as const

function Notes({ id, notes }: { id: string; notes: Note[] }) {
  const mayWrite = useAccess().can('customers', 'change')
  const [text, setText] = useState('')
  const change = (next: (notes: Note[]) => Note[]) => customers.set((all) => all.map((c) => (c.id === id ? { ...c, notes: next(c.notes) } : c)))
  return (
    <Section title={tr('Notes')}>
      {mayWrite && <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          change((all) => [{ id: `n${Date.now()}`, who: tr('Inês Matos'), when: tr('Just now'), text: text.trim() }, ...all])
          setText('')
        }}
      >
        <TextArea hideLabel label={tr('New note')} placeholder={tr('Something the team should know')} rows={2} value={text} onChange={setText} />
        {text.trim() && <Button type="submit" size="small" className="mt-2">{tr('Save note')}</Button>}
      </form>}
      <ul className="grid gap-5 not-first:mt-5">
        {notes.map((n) => (
          <li key={n.id} className="group grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3">
            <Avatar name={n.who} size="small" decorative />
            <div><p className="text-[0.8125rem] text-ink-2">{n.who}, {n.when.toLowerCase().replace(/^(\d+ )(\w)/, (_, d: string, m: string) => d + m.toUpperCase())}</p><p className="mt-0.5 [overflow-wrap:anywhere] whitespace-pre-wrap">{n.text}</p></div>
            {mayWrite && <Button look="quiet" size="small" icon aria-label={tr('Delete the note by {who}', { who: n.who })} onClick={() => { change((all) => all.filter((x) => x.id !== n.id)); toast(tr('Note deleted'), { undo: () => change(() => notes) }) }}><TrashIcon /></Button>}
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function CustomerPage() {
  const { id = '' } = useParams()
  const c = customers.use().find((x) => x.id === id)
  const chat = chats.use().find((x) => x.customer === id)
  const [view, setView] = useInLink('show', views)
  const everyBill = invoices.use()
  const { can } = useAccess()
  const everyTile = products.use()
  if (!c) return <><h1>{tr('Customer not found')}</h1><Empty title={tr('Nobody lives at this address')} action={<LinkButton to="/customers" look="secondary">{tr('See all customers')}</LinkButton>}>{tr('They may have been removed, or the link is wrong.')}</Empty></>
  const s = standing(c.name)
  const theirOrders = ordersOf(c.name)
  const theirBills = everyBill.filter((i) => i.customer === c.name)
  const theirSamples = (c.samples ?? []).flatMap((p) => everyTile.find((x) => x.id === p) ?? [])
  const figures: [string, string][] = [[tr('Spent'), money(s.spent)], [tr('Orders'), String(s.orders)], [tr('Usual order'), s.orders ? money(s.spent / s.orders) : tr('None yet')], [tr('Late'), s.late ? money(s.late) : tr('Nothing')]]
  return (
    <>
      <Breadcrumb items={[{ label: tr('Customers'), to: '/customers' }, { label: c.name }]} />
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-4">
        {s.favourite && <Floor tile={s.favourite} cols={4} rows={4} className="size-20 shrink-0 rounded-xl" />}
        <div className="me-auto">
          <h1>{c.name}</h1>
          <p className="mt-1 text-ink-2">{tr('{kind} in {city}', { kind: tr(c.kind), city: c.city })}{s.favourite && tr(', buys {name} most', { name: tiles[s.favourite].name })}</p>
        </div>
        <div className="flex gap-2">
          {chat && <LinkButton look="secondary" to={`/chat/${chat.id}`}><ChatCircleIcon aria-hidden />{tr('Chat')}</LinkButton>}
          <LinkButton to={`/mail/drafts?to=${encodeURIComponent(c.email)}`}><EnvelopeSimpleIcon aria-hidden />{tr('Write email')}</LinkButton>
        </div>
      </div>
      <dl className="mt-8 grid grid-cols-2 gap-y-5 border-y border-line py-5 sm:grid-cols-4">
        {figures.map(([name, value]) => <div key={name}><dt className="text-ink-2">{name}</dt><dd className={`text-xl font-[540] tracking-tight ${name === 'Late' && s.late ? 'text-bad' : ''}`}>{value}</dd></div>)}
      </dl>
      <div className="mt-8 grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0">
          <Tabs
            label={tr('About {name}', { name: c.name })} value={view} onChange={(v) => setView(v as typeof view)}
            tabs={[
              { value: 'orders', label: tr('Orders'), count: theirOrders.length, panel: <DataTable label={tr('Orders')} rows={theirOrders} columns={columns} getId={(o) => o.id} sort={{ id: 'order', desc: true }} pageSize={8} empty={tr('No orders yet. The first one shows up here.')} /> },
              ...(can('invoices') ? [{ value: 'invoices', label: tr('Invoices'), count: theirBills.length, panel: <DataTable label={tr('Invoices')} rows={theirBills} columns={bills} getId={(i) => i.id} sort={{ id: 'day', desc: true }} pageSize={8} empty={tr('No invoices yet.')} /> }] : []),
              ...(can('customers', 'change') ? [{
                value: 'samples', label: tr('Samples'), count: theirSamples.length,
                panel: (
                  <RelatedList
                    look="plain" title={tr('Samples they have')} words={tr('So nobody sends the same tile twice.')} one={tr('sample')} rows={theirSamples} all={everyTile} columns={samples} getId={(p) => p.id} nameOf={(p) => p.name}
                    art={(p) => <Picture product={p} across={1} className="size-7 shrink-0 rounded-md ring-1 ring-line" />}
                    onChange={(next) => customers.set((all) => all.map((x) => (x.id === c.id ? { ...x, samples: next.map((p) => p.id) } : x)))}
                    empty={tr('No samples yet. Add the ones you send.')}
                  />
                ),
              }] : []),
            ]}
          />
        </div>
        <div className="grid gap-6">
          <Section title={tr('Details')}>
            <Details
              items={[
                { name: tr('Contact'), value: c.contact },
                { name: tr('Email'), value: c.email, copy: c.email },
                { name: tr('Place'), value: [c.city, c.country].filter(Boolean).join(', ') },
                { name: tr('Customer since'), value: shortDate(c.since) },
                { name: tr('Looked after by'), value: c.owner },
              ]}
            />
          </Section>
          <Notes id={c.id} notes={c.notes} />
        </div>
      </div>
    </>
  )
}
