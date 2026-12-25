import { type Order, orders } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { Tile, tiles } from '@/demo/tiles'
import { count, day, money } from '@/lib/format'
import { type Column, DataTable } from '@/ui/data-table'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when some people compare numbers and others look for one thing. If everyone does the same job, choose the best view for it and leave out the button.',
  examples: [{ show: 'ThreeWays', title: 'Three ways to see orders', note: 'Search, filters, sorting and pages stay as they are when you switch.', wide: true }],
  options: [
    ['card', 'Draws a row as a card, and adds the button to switch. Phones start with cards.'],
    ['line', 'Draws a row as one line of a list, and adds that to the button.'],
  ],
}

const columns: Column<Order>[] = [
  { id: 'customer', header: 'Customer', width: 210, value: (o) => o.customer, cell: (o) => <span className="font-[560]">{o.customer}</span> },
  { id: 'tile', header: 'Tile', width: 130, value: (o) => tiles[o.tile].name, filter: 'choice' },
  { id: 'placed', header: 'Placed', width: 100, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: 'Pieces', width: 100, value: (o) => o.pieces, cell: (o) => count(o.pieces), number: true },
  { id: 'total', header: 'Total', width: 110, value: (o) => o.total, cell: (o) => money(o.total), number: true },
  { id: 'status', header: 'Status', width: 150, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} />, filter: 'choice' },
]

export function ThreeWays() {
  return (
    <DataTable
      label="Orders three ways" rows={orders} columns={columns} getId={(o) => o.id} pageSize={9} sort={{ id: 'placed', desc: true }} search="Customer or tile"
      card={(o) => (
        <>
          <div className="flex items-start gap-3">
            <Tile id={o.tile} size={48} className="shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1"><p className="truncate font-[560]">{o.customer}</p><p className="text-ink-2">{o.city}, {day(o.placed)}</p></div>
          </div>
          <p className="mt-4">{count(o.pieces)} {tiles[o.tile].name}</p>
          <div className="mt-1 flex items-center justify-between gap-2"><StatusMark status={o.status} /><span className="font-[560]">{money(o.total)}</span></div>
        </>
      )}
      line={(o) => (
        <div className="flex items-center gap-3">
          <Tile id={o.tile} size={32} className="shrink-0 rounded-md" />
          <div className="min-w-0 flex-1"><p className="truncate font-[560]">{o.customer}</p><StatusMark status={o.status} /></div>
          <div className="text-end"><p className="font-[560]">{money(o.total)}</p><p className="text-ink-2">{day(o.placed)}</p></div>
        </div>
      )}
    />
  )
}
