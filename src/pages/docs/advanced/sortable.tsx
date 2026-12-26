import { useState } from 'react'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { SortableList } from '@/ui/sortable'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when the order is a choice only a person can make, such as what to show first. If a rule can decide, sort for them.',
  examples: [{ show: 'ShopWindow', title: 'Shop window', note: 'Drag the dots. With the keyboard, press space on them and use the arrow keys.' }],
  options: [['label', 'Names the list.'], ['items', 'In order. Each needs an id and a name, and the name is read out while it moves.'], ['onChange', 'Gets the items in their new order.'], ['children', 'Draws one row.']],
}

export function ShopWindow() {
  const [items, setItems] = useState((['kenanga', 'kinta', 'telaga', 'sireh'] as TileId[]).map((id) => ({ id, name: tiles[id].name })))
  return (
    <div className="w-full max-w-sm">
      <SortableList label="Tiles in the shop window" items={items} onChange={setItems}>
        {(item, at) => (
          <div className="flex items-center gap-3">
            <Tile id={item.id} size={36} className="rounded-md" />
            <span className="flex-1 font-[560]">{item.name}</span>
            <span className="text-ink-2">{at === 0 ? 'Shown first' : at + 1}</span>
          </div>
        )}
      </SortableList>
    </div>
  )
}
