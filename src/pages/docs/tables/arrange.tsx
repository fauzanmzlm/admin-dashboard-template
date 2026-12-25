import { useState } from 'react'
import { type Order, orders } from '@/demo/data'
import { Tile, tiles } from '@/demo/tiles'
import { count, day } from '@/lib/format'
import { type Column, DataTable } from '@/ui/data-table'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when the order itself means something, such as what is fired first. If people only want newest or largest on top, let them sort instead.',
  examples: [{ show: 'Kiln', title: 'What goes in the kiln next', note: 'Drag a row by its dots. With the keyboard, press space on the dots, then the arrow keys. Sort by a heading, and a button takes you back to your own order.', wide: true }],
  options: [['onArrange', 'Gets every row in the new order. Rows can be moved while the table isn\'t sorted, grouped or filtered.', "rows can't be moved"]],
}

const columns: Column<Order>[] = [
  { id: 'tile', header: 'Tile', width: 170, value: (o) => tiles[o.tile].name, cell: (o) => <span className="flex items-center gap-3 font-[560]"><Tile id={o.tile} size={28} className="shrink-0 rounded-[5px]" />{tiles[o.tile].name}</span> },
  { id: 'customer', header: 'For', width: 200, value: (o) => o.customer },
  { id: 'placed', header: 'Placed', width: 110, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: 'Pieces', width: 100, value: (o) => o.pieces, cell: (o) => count(o.pieces), number: true, sum: 'total' },
]

export function Kiln() {
  const [rows, setRows] = useState(orders.slice(0, 7))
  const arrange = (next: Order[]) => {
    setRows(next)
    toast('The kiln order is saved', { undo: () => setRows(rows) })
  }
  return <DataTable label="Next in the kiln" rows={rows} columns={columns} getId={(o) => o.id} nameRow={(o) => `${tiles[o.tile].name} for ${o.customer}`} onArrange={arrange} />
}
