import { PackageIcon, TruckIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { type Order, orders, type Status, statuses } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { tiles } from '@/demo/tiles'
import { day, money } from '@/lib/format'
import { Button } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Select } from '@/ui/select'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

const columns: Column<Order>[] = [
  { id: 'customer', header: 'Customer', width: 210, value: (o) => o.customer, cell: (o) => <span className="font-[560]">{o.customer}</span> },
  { id: 'order', header: 'Order', width: 90, value: (o) => o.id },
  { id: 'city', header: 'City', width: 120, value: (o) => o.city, hidden: true },
  { id: 'tile', header: 'Tile', width: 120, value: (o) => tiles[o.tile].name },
  { id: 'placed', header: 'Placed', width: 100, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: 'Pieces', width: 90, value: (o) => o.pieces, number: true, hidden: true },
  { id: 'total', header: 'Total', width: 100, value: (o) => o.total, cell: (o) => money(o.total), number: true },
  { id: 'status', header: 'Status', width: 140, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
]

export const page: Page = {
  when: 'Use it for a list people work through: finding, sorting and changing many rows. For fewer than about ten rows, a plain table is enough.',
  examples: [
    { show: 'Everything', title: 'Search, filter, sort and select', note: 'Tick a few rows to see what can be done with them. Export saves what is showing.', wide: true },
    { show: 'Small', title: 'Only what you need', note: 'Leave an option out and its part goes away.', wide: true },
    { show: 'NothingYet', title: 'Nothing yet', wide: true },
    { show: 'OnTheWay', title: 'Loading, and when it fails', note: 'Load it again and it fails the first time, so you can see both.', wide: true },
  ],
  options: [
    ['columns', 'Each has an id, a header and a value to sort by. cell draws it another way.'],
    ['rows, getId', 'The data, and what makes each row unique.'],
    ['search', 'Adds a search box, and sets its hint.', 'no search'],
    ['sort', 'The column to sort by at first.', 'the order you give'],
    ['actions', 'Adds tick boxes, and returns the buttons for the ticked rows.', 'no tick boxes'],
    ['choose', 'Lets people hide and show columns.'],
    ['file', 'Adds an export button that saves a CSV file with this name.'],
    ['filters', 'Your own filters, beside the search.'],
    ['pageSize', 'Rows on each page.', '10'],
    ['sizes', 'Lets people choose how many rows a page holds.'],
    ['tint', 'Colours rows that need someone: bad, warn or good.'],
    ['waiting', 'Shows grey lines while the rows are on their way.'],
    ['retry', 'Shows an error, and runs when someone asks to try again.'],
  ],
}

export function Everything() {
  const [list, setList] = useState(orders)
  const [status, setStatus] = useState<'any' | Status>('any')
  const move = (rows: Order[], to: Status, clear: () => void) => {
    const ids = new Set(rows.map((r) => r.id))
    setList((all) => all.map((o) => (ids.has(o.id) ? { ...o, status: to } : o)))
    clear()
    toast(`${rows.length} moved to ${to}`, { undo: () => setList(list) })
  }
  return (
    <DataTable
      label="Orders"
      rows={status === 'any' ? list : list.filter((o) => o.status === status)}
      columns={columns}
      getId={(o) => o.id}
      nameRow={(o) => `order ${o.id}`}
      sort={{ id: 'order', desc: true }}
      search="Customer, city or number"
      sizes={[10, 25, 50]}
      choose
      file="orders"
      filters={<Select hideLabel label="Status" className="w-40" value={status} onChange={setStatus} options={[{ value: 'any', label: 'Any status' }, ...statuses.map((s) => ({ value: s, label: s }))]} />}
      actions={(rows, clear) => (
        <>
          <Button look="secondary" onClick={() => move(rows, 'Packing', clear)}><PackageIcon aria-hidden /> Start packing</Button>
          <Button look="secondary" onClick={() => move(rows, 'Shipped', clear)}><TruckIcon aria-hidden /> Mark as shipped</Button>
        </>
      )}
    />
  )
}

export function Small() {
  return <DataTable label="Large orders" rows={orders.filter((o) => o.total > 12_000)} columns={columns.filter((c) => ['customer', 'tile', 'total'].includes(c.id))} getId={(o) => o.id} pageSize={5} sort={{ id: 'total', desc: true }} />
}

export function NothingYet() {
  return <DataTable label="Returns" rows={[] as Order[]} columns={columns} getId={(o) => o.id} empty="No returns. They show up here as soon as a customer asks for one." />
}

export function OnTheWay() {
  const [step, setStep] = useState<'waiting' | 'failed' | 'here'>('here')
  const [tries, setTries] = useState(0)
  useEffect(() => {
    if (step !== 'waiting') return
    const timer = setTimeout(() => setStep(tries % 2 ? 'failed' : 'here'), 1200)
    return () => clearTimeout(timer)
  }, [step, tries])
  const load = () => {
    setTries((n) => n + 1)
    setStep('waiting')
  }
  return (
    <>
      <div className="pb-4"><Button look="secondary" busy={step === 'waiting'} onClick={load}>Load again</Button></div>
      <DataTable label="Newest orders" rows={step === 'here' ? orders.slice(0, 5) : []} columns={columns} getId={(o) => o.id} pageSize={5} waiting={step === 'waiting'} retry={step === 'failed' ? load : undefined} />
    </>
  )
}
