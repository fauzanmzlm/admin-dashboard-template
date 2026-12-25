import { useState } from 'react'
import { range, type RangeLine } from '@/demo/range'
import { Tile, tiles } from '@/demo/tiles'
import { count, price } from '@/lib/format'
import type { Column } from '@/ui/data-table'
import { RelatedList } from '@/ui/related-list'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it under a record, for things that exist on their own and can belong to it: the tiles in an offer, the people on a project. If the rows only exist inside the record, such as the lines of an order, use repeating rows.',
  examples: [{ show: 'Offer', title: 'Tiles in an offer', note: 'Add a few at once, or take one off. The tile itself is never deleted, and you can undo it.', wide: true }],
  options: [
    ['rows, onChange', 'What is on the list now, and what to do when it changes.'],
    ['all', 'Everything that could be on it. The window shows only what is missing.'],
    ['one', 'What one of them is called, for the buttons.'],
    ['columns, getId, nameOf', 'The same columns as a data table, and how to name a row.'],
    ['art', 'A small picture beside each name in the window.'],
    ['aside', 'More buttons beside Add, such as one that makes a new item.'],
  ],
}

const columns: Column<RangeLine>[] = [
  { id: 'tile', header: 'Tile', width: 200, value: (r) => tiles[r.tile].name, cell: (r) => <span className="flex items-center gap-3"><Tile id={r.tile} size={28} className="shrink-0 rounded-md" /><span className="font-[560]">{tiles[r.tile].name}</span></span> },
  { id: 'price', header: 'Each', width: 100, number: true, value: (r) => tiles[r.tile].price, cell: (r) => price(tiles[r.tile].price) },
  { id: 'stock', header: 'In stock', width: 100, number: true, value: (r) => r.stock, cell: (r) => count(r.stock) },
]

export function Offer() {
  const [rows, setRows] = useState(range.slice(0, 2))
  return (
    <RelatedList
      level={3} title="Tiles in this offer" words="The customer sees them in this order." one="tile"
      rows={rows} all={range} onChange={setRows} columns={columns} getId={(r) => r.tile} nameOf={(r) => tiles[r.tile].name}
      art={(r) => <Tile id={r.tile} size={28} className="shrink-0 rounded-md" />}
      empty="No tiles yet. Add the first one."
    />
  )
}
