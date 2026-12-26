import { useState } from 'react'
import { Tile, tileIds, tiles } from '@/demo/tiles'
import { TwoLists } from '@/ui/two-lists'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when people choose many from many and need to see both sides, such as who can open a folder. For fewer than ten choices, use tick boxes.',
  examples: [
    { show: 'Shop', title: 'What the shop sells', note: 'Tick a few, then press the arrow.', wide: true },
    { show: 'Columns', title: 'Columns in a report', wide: true },
    { show: 'Empty', title: 'Starting empty', wide: true },
  ],
  keys: [[['Tab'], 'Moves through the search, the items and the arrows'], [['Space'], 'Ticks an item'], [['Enter'], 'Moves what is ticked, on an arrow']],
  options: [
    ['from, to', 'The names of the two lists.'],
    ['items', 'Everything there is, with an optional picture.'],
    ['value, onChange', 'What is in the second list, in order.'],
  ],
}

export function Shop() {
  const [sold, setSold] = useState<string[]>(['kinta', 'kenanga'])
  return <TwoLists from="In the workshop" to="In the shop" value={sold} onChange={setSold} items={tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={20} className="shrink-0 rounded-xs" /> }))} />
}

export function Columns() {
  const [shown, setShown] = useState(['Order', 'Customer', 'Total'])
  return <TwoLists from="Left out" to="In the report" value={shown} onChange={setShown} items={['Order', 'Customer', 'City', 'Tile', 'Boxes', 'Total', 'SST', 'Paid on', 'Sent on', 'Driver'].map((c) => ({ value: c, label: c }))} />
}

export function Empty() {
  const [invited, setInvited] = useState<string[]>([])
  return <TwoLists from="Team" to="Invited" value={invited} onChange={setInvited} items={['Aisyah Rahman', 'Michelle Tan', 'Suresh Kumar', 'Farah Idris', 'Hafiz Osman'].map((n) => ({ value: n, label: n }))} />
}
