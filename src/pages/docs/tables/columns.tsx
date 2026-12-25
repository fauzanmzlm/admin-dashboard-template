import { orders } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { tiles } from '@/demo/tiles'
import { count, day, money, price } from '@/lib/format'
import { type Column, DataTable } from '@/ui/data-table'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for wide tables, where people keep one column in sight while they look across. If a table needs this for everyone, try showing fewer columns first.',
  examples: [{ show: 'Wide', title: 'Resize, move, pin and hide', note: 'Drag a heading to move its column, or use the three dots. Drag the line between two headings to change the width, or focus it and use the arrow keys.', wide: true }],
  options: [
    ['adjust', 'Turns on resizing, moving and the menu in each heading.'],
    ['choose', 'Adds the Columns button, to bring hidden ones back.'],
    ['width', 'On a column: how wide it starts, in pixels.', '150'],
  ],
}

type Row = (typeof orders)[number]
const columns: Column<Row>[] = [
  { id: 'customer', header: 'Customer', width: 230, value: (o) => o.customer, cell: (o) => <span className="font-[560]">{o.customer}</span> },
  { id: 'order', header: 'Order', width: 120, value: (o) => o.id },
  { id: 'city', header: 'City', width: 140, value: (o) => o.city },
  { id: 'tile', header: 'Tile', width: 150, value: (o) => tiles[o.tile].name },
  { id: 'heat', header: 'Fired at', width: 140, value: (o) => tiles[o.tile].heat, cell: (o) => `${count(tiles[o.tile].heat)} °C`, number: true },
  { id: 'placed', header: 'Placed', width: 130, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: 'Pieces', width: 130, value: (o) => o.pieces, number: true },
  { id: 'each', header: 'Each', width: 120, value: (o) => tiles[o.tile].price, cell: (o) => price(tiles[o.tile].price), number: true },
  { id: 'total', header: 'Total', width: 130, value: (o) => o.total, cell: (o) => money(o.total), number: true },
  { id: 'status', header: 'Status', width: 170, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
]

export function Wide() {
  return <DataTable adjust choose label="Orders, every column" rows={orders} columns={columns} getId={(o) => o.id} pageSize={8} />
}
