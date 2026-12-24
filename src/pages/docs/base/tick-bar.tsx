import { ArchiveIcon, TruckIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { orders } from '@/demo/data'
import { Tile } from '@/demo/tiles'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { TickBar } from '@/ui/tick-bar'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it on long lists, where the top of the list may be out of sight. A data table already shows its actions above the rows, so it needs no bar.',
  examples: [
    { show: 'Orders', title: 'Ticked orders', note: 'Tick one or more. The bar comes up from the bottom.' },
    { show: 'Danger', title: 'With something that removes', note: 'Keep it last, and let people undo it.' },
    { show: 'Alone', title: 'With one action' },
  ],
  keys: [[['Space'], 'Ticks an item'], [['Tab'], 'Moves on through the list, then to the bar']],
  options: [
    ['count', 'How many are ticked. At 0 the bar goes away.'],
    ['onClear', 'Takes every tick away.'],
    ['children', 'The buttons. Two or three at most.'],
    ['inside', 'Keeps it at the bottom of the nearest box.', 'at the bottom of the window'],
  ],
}

export function Orders() {
  const [rows, setRows] = useState(orders.slice(0, 6))
  const [on, setOn] = useState<string[]>([])
  const take = (words: string) => {
    const before = rows
    setRows(rows.filter((o) => !on.includes(o.id)))
    setOn([])
    toast(`${on.length} ${on.length === 1 ? 'order' : 'orders'} ${words}`, { undo: () => setRows(before) })
  }
  return (
    <div className="relative w-full max-w-md pb-16">
      <ul className="divide-y divide-line border-y border-line">
        {rows.map((o) => (
          <li key={o.id} className="py-2.5"><Checkbox checked={on.includes(o.id)} onCheckedChange={(add) => setOn(add ? [...on, o.id] : on.filter((x) => x !== o.id))}><Tile id={o.tile} size={28} className="rounded-md" /><span className="truncate">{o.customer}</span></Checkbox></li>
        ))}
      </ul>
      <TickBar inside count={on.length} onClear={() => setOn([])}>
        <Button look="secondary" onClick={() => take('sent')}><TruckIcon aria-hidden />Send</Button>
        <Button look="secondary" onClick={() => take('archived')}><ArchiveIcon aria-hidden />Archive</Button>
      </TickBar>
    </div>
  )
}

export function Danger() {
  return (
    <div className="relative h-20 w-full max-w-md">
      <TickBar inside count={3} onClear={() => toast('Nothing is ticked now')}>
        <Button look="secondary" onClick={() => toast('Moved to the workshop')}>Move</Button>
        <Button look="danger" onClick={() => toast('3 files removed', { undo: () => toast('Brought back') })}>Remove</Button>
      </TickBar>
    </div>
  )
}

export function Alone() {
  return (
    <div className="relative h-20 w-full max-w-md">
      <TickBar inside count={1240} onClear={() => toast('Nothing is ticked now')}>
        <Button onClick={() => toast('Labels on their way to the printer')}>Print labels</Button>
      </TickBar>
    </div>
  )
}
