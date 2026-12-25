import { CaretRightIcon } from '@phosphor-icons/react'
import { Fragment, useState } from 'react'
import { type Order, orders } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { Tile, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { monthName } from '@/lib/dates'
import { count, day, money } from '@/lib/format'
import { Button } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Select } from '@/ui/select'
import { NumberCell, NumberHead, Table } from '@/ui/table'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use groups when people ask about totals first and rows second. Use rows that open when each has detail that only some people need.',
  examples: [
    { show: 'Groups', title: 'Groups with totals', note: 'Change what the rows are grouped by, and the totals follow.', wide: true },
    { show: 'InADataTable', title: 'In the data table', note: 'Search, sort and group at once. The bottom row adds up whatever is showing.', wide: true },
    { show: 'RowsThatOpen', title: 'Rows that open', wide: true },
  ],
  options: [
    ['groups', 'On a data table: the columns people can group by.', 'no grouping'],
    ['groupBy', 'On a column: what to gather rows by, such as the month of a date.', 'the value'],
    ['sum', 'On a column: total or average, for every group and at the bottom.', 'nothing'],
    ['write', 'On a column: how a total is written, such as an amount of money.'],
  ],
}

const kinds = {
  status: { label: 'Status', of: (o: Order): string => o.status },
  tile: { label: 'Tile', of: (o: Order): string => tiles[o.tile].name },
  customer: { label: 'Customer', of: (o: Order): string => o.customer },
}

function Opener({ open, controls, children, onPress }: { open: boolean; controls?: string; children: string; onPress: () => void }) {
  return (
    <button type="button" aria-expanded={open} aria-controls={controls} onClick={onPress} className="flex items-center gap-2 rounded text-start font-[560]">
      <CaretRightIcon size={12} weight="bold" aria-hidden className={cx('shrink-0 transition-transform duration-150', open ? 'rotate-90' : 'rtl:rotate-180')} />
      {children}
    </button>
  )
}

export function Groups() {
  const recent = orders.slice(0, 40)
  const [by, setBy] = useState<keyof typeof kinds>('status')
  const [open, setOpen] = useState<string[]>(['In kiln'])
  const groups = [...Map.groupBy(recent, kinds[by].of)].sort((a, b) => b[1].length - a[1].length)
  const sum = (list: Order[], key: 'pieces' | 'total') => list.reduce((all, o) => all + o[key], 0)
  const all = open.length === groups.length
  return (
    <>
      <div className="flex items-end justify-between gap-3 pb-4">
        <Select
          className="w-44"
          label="Group by"
          value={by}
          onChange={(v) => {
            setBy(v)
            setOpen([])
          }}
          options={(Object.keys(kinds) as (keyof typeof kinds)[]).map((k) => ({ value: k, label: kinds[k].label }))}
        />
        <Button look="secondary" className="h-10" onClick={() => setOpen(all ? [] : groups.map(([name]) => name))}>{all ? 'Close all' : 'Open all'}</Button>
      </div>
      <Table caption="Last 40 orders, in groups">
        <thead><tr><th scope="col">{kinds[by].label}</th><th scope="col">Placed</th><NumberHead>Pieces</NumberHead><NumberHead>Total</NumberHead></tr></thead>
        <tbody>
          {groups.map(([name, list]) => (
            <Fragment key={name}>
              <tr className="bg-side">
                <th scope="row"><Opener open={open.includes(name)} onPress={() => setOpen((o) => (o.includes(name) ? o.filter((n) => n !== name) : [...o, name]))}>{name}</Opener></th>
                <td className="text-ink-2">{list.length} {list.length === 1 ? 'order' : 'orders'}</td>
                <NumberCell className="font-[560]">{count(sum(list, 'pieces'))}</NumberCell>
                <NumberCell className="font-[560]">{money(sum(list, 'total'))}</NumberCell>
              </tr>
              {open.includes(name) && list.map((o) => <tr key={o.id}><td className="ps-8.5!">{by === 'customer' ? `Order ${o.id}` : o.customer}</td><td className="whitespace-nowrap">{day(o.placed)}</td><NumberCell>{count(o.pieces)}</NumberCell><NumberCell>{money(o.total)}</NumberCell></tr>)}
            </Fragment>
          ))}
        </tbody>
        <tfoot><tr><th scope="row" colSpan={2}>All 40 orders</th><NumberCell>{count(sum(recent, 'pieces'))}</NumberCell><NumberCell>{money(sum(recent, 'total'))}</NumberCell></tr></tfoot>
      </Table>
    </>
  )
}

const columns: Column<Order>[] = [
  { id: 'customer', header: 'Customer', width: 210, value: (o) => o.customer },
  { id: 'status', header: 'Status', width: 150, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
  { id: 'placed', header: 'Placed', width: 110, value: (o) => o.placed, cell: (o) => day(o.placed), groupBy: (o) => monthName(o.placed) },
  { id: 'pieces', header: 'Pieces', width: 110, value: (o) => o.pieces, cell: (o) => count(o.pieces), number: true, sum: 'average' },
  { id: 'total', header: 'Total', width: 120, value: (o) => o.total, cell: (o) => money(o.total), number: true, sum: 'total', write: (v) => money(Number(v)) },
]

export function InADataTable() {
  return <DataTable label="Orders to group" rows={orders} columns={columns} getId={(o) => o.id} pageSize={6} search="Customer or status" groups={['status', 'customer', 'placed']} views={[{ name: 'By month', fixed: true, group: 'placed' }, { name: 'All', fixed: true }]} />
}

export function RowsThatOpen() {
  const [open, setOpen] = useState<string | undefined>('48213')
  return (
    <Table caption="Orders with details">
      <thead><tr><th scope="col">Customer</th><th scope="col">Status</th><NumberHead>Total</NumberHead></tr></thead>
      <tbody>
        {orders.slice(0, 5).map((o) => (
          <Fragment key={o.id}>
            <tr>
              <td><Opener open={open === o.id} controls={open === o.id ? `detail-${o.id}` : undefined} onPress={() => setOpen(open === o.id ? undefined : o.id)}>{o.customer}</Opener></td>
              <td><StatusMark status={o.status} /></td>
              <NumberCell>{money(o.total)}</NumberCell>
            </tr>
            {open === o.id && (
              <tr id={`detail-${o.id}`} className="border-t-0!">
                <td colSpan={3} className="ps-8.5!">
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pb-2">
                    <Tile id={o.tile} size={64} className="rounded-lg" />
                    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
                      <dt className="text-ink-2">Tile</dt><dd>{count(o.pieces)} {tiles[o.tile].name}</dd>
                      <dt className="text-ink-2">Placed</dt><dd>{day(o.placed)}</dd>
                      <dt className="text-ink-2">Going to</dt><dd>{o.city}</dd>
                    </dl>
                  </div>
                </td>
              </tr>
            )}
          </Fragment>
        ))}
      </tbody>
    </Table>
  )
}
