import { useState } from 'react'
import { type Order, orders } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { tiles } from '@/demo/tiles'
import { count, day, money } from '@/lib/format'
import { type Column, DataTable, type TableView } from '@/ui/data-table'
import type { Page } from '../types'

const columns: Column<Order>[] = [
  { id: 'customer', header: 'Customer', width: 200, value: (o) => o.customer, cell: (o) => <span className="font-[560]">{o.customer}</span>, filter: 'words' },
  { id: 'tile', header: 'Tile', width: 130, value: (o) => tiles[o.tile].name, filter: 'choice' },
  { id: 'placed', header: 'Placed', width: 120, value: (o) => o.placed, cell: (o) => day(o.placed), filter: 'date' },
  { id: 'pieces', header: 'Pieces', width: 120, value: (o) => o.pieces, cell: (o) => count(o.pieces), number: true, filter: 'number' },
  { id: 'total', header: 'Total', width: 120, value: (o) => o.total, cell: (o) => money(o.total), number: true, filter: 'number', write: (v) => money(Number(v)) },
  { id: 'status', header: 'Status', width: 150, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} />, filter: 'choice' },
]

export const page: Page = {
  when: 'Use column filters when people narrow a list in ways you can\'t guess. If everyone filters by the same thing, put that one filter beside the search instead.',
  examples: [
    { show: 'InABox', title: 'One filter box', note: 'The funnel opens every filter at once. The table changes when you press Apply filters.', wide: true },
    { show: 'ByColumn', title: 'A filter in each heading', note: 'Press a funnel. Each filter that is on becomes a tag, and the cross takes it off.', wide: true },
    { show: 'Views', title: 'Saved views', note: 'Change the filters, the sorting or the columns, then save that as a view of your own.', wide: true },
  ],
  options: [
    ['filter', 'On a column: words, number, date or choice.', 'no filter'],
    ['headFilters', 'Puts a funnel in every heading as well.', 'only the filter box'],
    ['filterBy', 'On a column: what the filter looks at, when that is not the value it sorts by.'],
    ['write', 'On a column: how a filter writes a value, such as an amount of money.'],
    ['views', 'Ready-made ways to see the table. It opens on the first. Mark one fixed and nobody can delete it.'],
    ['onViews', 'Gets the list when someone saves, renames or deletes a view. Keep it with their account.', "people can't save their own"],
  ],
}

export function InABox() {
  return <DataTable label="Orders to filter" rows={orders} columns={columns} getId={(o) => o.id} pageSize={5} search="Customer or tile" />
}

export function ByColumn() {
  return <DataTable headFilters label="Orders to narrow down" rows={orders} columns={columns} getId={(o) => o.id} pageSize={8} sizes={[8, 25, 50]} />
}

export function Views() {
  const [views, setViews] = useState<TableView[]>([
    { name: 'All', fixed: true },
    { name: 'Late', fixed: true, filters: { status: { kind: 'choice', any: ['Payment late'] } } },
    { name: 'Large', filters: { total: { kind: 'number', from: 10_000 } }, sort: { id: 'total', desc: true }, hidden: ['pieces'] },
  ])
  return <DataTable label="Orders with views" rows={orders} columns={columns} getId={(o) => o.id} pageSize={6} views={views} onViews={setViews} choose search="Customer or tile" />
}
