import { useState } from 'react'
import { type Order, orders } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { Tile, tiles } from '@/demo/tiles'
import { count, day, money } from '@/lib/format'
import type { Column } from '@/ui/data-table'
import { TablePick } from '@/ui/table-pick'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when people need to compare before they choose, such as orders from the same customer. When the name says enough, a search select is quicker.',
  examples: [
    { show: 'OneOrder', title: 'One order', note: 'Search, sort, then press Choose.' },
    { show: 'Boxes', title: 'Several orders', note: 'Tick a few and add them together. What is chosen already isn’t in the table.' },
    { show: 'Missing', title: 'With an error' },
  ],
  keys: [[['Enter'], 'Opens the window'], [['Tab'], 'Moves through the search, the headings and the rows'], [['Esc'], 'Closes it and changes nothing']],
  options: [
    ['rows, columns', 'The same as on a data table.'],
    ['value, onChange', 'The ids of what is chosen.'],
    ['one', 'What one of them is, such as “order”.'],
    ['many', 'Lets people choose several.'],
    ['art', 'A small picture beside each chosen name.'],
    ['filters', 'Extra filters, beside the search.'],
  ],
}

const columns: Column<Order>[] = [
  { id: 'id', header: 'Order', value: (o) => o.id, cell: (o) => <span className="font-[560]">{o.id}</span> },
  { id: 'customer', header: 'Customer', value: (o) => o.customer },
  { id: 'placed', header: 'Placed', value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: 'Pieces', value: (o) => o.pieces, cell: (o) => count(o.pieces), number: true },
  { id: 'total', header: 'Total', value: (o) => o.total, cell: (o) => money(o.total), number: true },
  { id: 'status', header: 'Status', value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
]
const same = {
  one: 'order', rows: orders, columns, getId: (o: Order) => o.id, nameOf: (o: Order) => `${o.id}, ${o.customer}`,
  art: (o: Order) => <Tile id={o.tile} size={20} className="shrink-0 rounded-sm" />,
}

export function OneOrder() {
  const [order, setOrder] = useState<string[]>([])
  const chosen = orders.find((o) => o.id === order[0])
  return <TablePick className="w-full max-w-sm" label="Which order is it about?" hint={chosen && `${count(chosen.pieces)} ${tiles[chosen.tile].name}`} value={order} onChange={setOrder} {...same} />
}

export function Boxes() {
  const [load, setLoad] = useState(orders.slice(0, 2).map((o) => o.id))
  return <TablePick many className="w-full max-w-md" label="Orders in this van" value={load} onChange={setLoad} {...same} />
}

export function Missing() {
  const [order, setOrder] = useState<string[]>([])
  return <TablePick className="w-full max-w-sm" label="Order to send back" error={order.length ? undefined : 'Choose an order.'} value={order} onChange={setOrder} {...same} />
}
