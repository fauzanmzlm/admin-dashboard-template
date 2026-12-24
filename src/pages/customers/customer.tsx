import { ChatCircleIcon, EnvelopeSimpleIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { chats } from '@/demo/chats'
import { customers, type Note, ordersOf, standing } from '@/demo/customers'
import { type Order } from '@/demo/data'
import { Floor } from '@/demo/floor'
import { StatusMark } from '@/demo/status'
import { Tile, tiles } from '@/demo/tiles'
import { shortDate } from '@/lib/dates'
import { count, day, money } from '@/lib/format'
import { Avatar } from '@/ui/avatar'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { TextArea } from '@/ui/field'
import { toast } from '@/ui/toast'

const columns: Column<Order>[] = [
  { id: 'order', header: 'Order', width: 90, value: (o) => o.id },
  { id: 'tile', header: 'Tile', width: 160, value: (o) => tiles[o.tile].name, cell: (o) => <span className="flex items-center gap-2.5"><Tile id={o.tile} size={24} className="rounded-sm" />{tiles[o.tile].name}</span> },
  { id: 'placed', header: 'Placed', width: 90, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: 'Pieces', width: 90, number: true, value: (o) => o.pieces, cell: (o) => count(o.pieces) },
  { id: 'total', header: 'Total', width: 100, number: true, value: (o) => o.total, cell: (o) => money(o.total) },
  { id: 'status', header: 'Status', width: 140, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
]

function Notes({ id, notes }: { id: string; notes: Note[] }) {
  const [text, setText] = useState('')
  const change = (next: (notes: Note[]) => Note[]) => customers.set((all) => all.map((c) => (c.id === id ? { ...c, notes: next(c.notes) } : c)))
  return (
    <section aria-labelledby="notes">
      <h2 id="notes" className="mb-3">Notes</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          change((all) => [{ id: `n${Date.now()}`, who: 'Inês Matos', when: 'Just now', text: text.trim() }, ...all])
          setText('')
        }}
      >
        <TextArea hideLabel label="New note" placeholder="Something the team should know" rows={2} value={text} onChange={setText} />
        {text.trim() && <Button type="submit" size="small" className="mt-2">Save note</Button>}
      </form>
      <ul className="mt-5 grid gap-5">
        {notes.map((n) => (
          <li key={n.id} className="group grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3">
            <Avatar name={n.who} size="small" decorative />
            <div><p className="text-[0.8125rem] text-ink-2">{n.who}, {n.when.toLowerCase().replace(/^(\d+ )(\w)/, (_, d: string, m: string) => d + m.toUpperCase())}</p><p className="mt-0.5 [overflow-wrap:anywhere] whitespace-pre-wrap">{n.text}</p></div>
            <Button look="quiet" size="small" icon aria-label={`Delete the note by ${n.who}`} onClick={() => { change((all) => all.filter((x) => x.id !== n.id)); toast('Note deleted', { undo: () => change(() => notes) }) }}><TrashIcon /></Button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function CustomerPage() {
  const { id = '' } = useParams()
  const c = customers.use().find((x) => x.id === id)
  const chat = chats.use().find((x) => x.customer === id)
  if (!c) return <><h1>Customer not found</h1><Empty title="Nobody lives at this address" action={<LinkButton to="/customers" look="secondary">See all customers</LinkButton>}>They may have been removed, or the link is wrong.</Empty></>
  const s = standing(c.name)
  const figures: [string, string][] = [['Spent', money(s.spent)], ['Orders', String(s.orders)], ['Usual order', s.orders ? money(s.spent / s.orders) : 'None yet'], ['Late', s.late ? money(s.late) : 'Nothing']]
  return (
    <>
      <Breadcrumb items={[{ label: 'Customers', to: '/customers' }, { label: c.name }]} />
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-4">
        {s.favourite && <Floor tile={s.favourite} cols={4} rows={4} className="size-20 shrink-0 rounded-xl" />}
        <div className="me-auto">
          <h1>{c.name}</h1>
          <p className="mt-1 text-ink-2">{c.kind} in {c.city}{s.favourite && `, buys ${tiles[s.favourite].name} most`}</p>
        </div>
        <div className="flex gap-2">
          {chat && <LinkButton look="secondary" to={`/chat/${chat.id}`}><ChatCircleIcon aria-hidden />Chat</LinkButton>}
          <LinkButton to={`/mail/drafts?to=${encodeURIComponent(c.email)}`}><EnvelopeSimpleIcon aria-hidden />Write email</LinkButton>
        </div>
      </div>
      <dl className="mt-8 grid grid-cols-2 gap-y-5 border-y border-line py-5 sm:grid-cols-4">
        {figures.map(([name, value]) => <div key={name}><dt className="text-ink-2">{name}</dt><dd className={`text-xl font-[540] tracking-tight ${name === 'Late' && s.late ? 'text-bad' : ''}`}>{value}</dd></div>)}
      </dl>
      <div className="mt-8 grid items-start gap-10 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <section aria-labelledby="orders" className="min-w-0">
          <h2 id="orders" className="mb-3">Orders since November</h2>
          <DataTable label="Orders" rows={ordersOf(c.name)} columns={columns} getId={(o) => o.id} sort={{ id: 'order', desc: true }} pageSize={8} empty="No orders yet. The first one shows up here." />
        </section>
        <div className="grid gap-10">
          <section aria-labelledby="details">
            <h2 id="details" className="mb-3">Details</h2>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 [&_dt]:text-ink-2">
              <dt>Contact</dt><dd>{c.contact}</dd>
              <dt>Email</dt><dd className="[overflow-wrap:anywhere]">{c.email}</dd>
              <dt>Place</dt><dd>{[c.city, c.country].filter(Boolean).join(', ')}</dd>
              <dt>Customer since</dt><dd>{shortDate(c.since)}</dd>
              <dt>Looked after by</dt><dd>{c.owner}</dd>
            </dl>
          </section>
          <Notes id={c.id} notes={c.notes} />
        </div>
      </div>
    </>
  )
}
