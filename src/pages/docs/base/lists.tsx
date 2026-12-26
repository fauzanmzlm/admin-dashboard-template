import { DotsThreeIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Menu } from '@/ui/menu'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use a list for items of one kind, read from top to bottom. When people need to compare several facts about each item, use a table.',
  examples: [
    { show: 'Plain', title: 'Bullets and numbers', note: 'Numbers only when the order matters.', wide: true },
    { show: 'Pairs', title: 'Names and values', note: 'For the details of one thing.' },
    { show: 'WithActions', title: 'With actions' },
    { show: 'Choosing', title: 'Choosing several', note: 'The whole row can be pressed.' },
    { show: 'Totals', title: 'Adding up' },
  ],
}

export function Plain() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <ul className="grid list-disc gap-1.5 ps-5 marker:text-ink-3">
        <li>Frost-proof, so it suits outdoor steps</li>
        <li>Safe near a stove</li>
        <li>Not for the bottom of a pool</li>
      </ul>
      <ol className="grid list-decimal gap-1.5 ps-5 marker:text-ink-3">
        <li>Dust the back of the tile</li>
        <li>Spread adhesive with a notched trowel</li>
        <li>Press, twist a little, and leave for a day</li>
      </ol>
    </div>
  )
}

export function Pairs() {
  const facts = [['Customer', 'Hotel Bayu'], ['Deliver to', '212 Jalan Bunga Raya, Ipoh'], ['Tiles', '2,900 Telaga ring'], ['Pallets', '4']] as const
  return (
    <dl className="w-full max-w-md divide-y divide-line">
      {facts.map(([name, value]) => (
        <div key={name} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 py-2.5">
          <dt className="text-ink-2">{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function WithActions() {
  const stock: [TileId, string][] = [['kinta', '4,120 in stock'], ['sireh', '860 in stock'], ['senja', 'Fires again on Monday']]
  return (
    <ul className="w-full max-w-md divide-y divide-line">
      {stock.map(([id, note]) => (
        <li key={id} className="flex items-center gap-3 py-2.5">
          <Tile id={id} size={36} className="rounded-md" />
          <div className="min-w-0 flex-1">
            <p className="font-[560]">{tiles[id].name}</p>
            <p className="text-[0.8125rem] text-ink-2">{note}</p>
          </div>
          <Menu
            align="end"
            trigger={<Button look="quiet" icon aria-label={`Actions for ${tiles[id].name}`}><DotsThreeIcon weight="bold" /></Button>}
            entries={[{ label: 'Order more', run: () => toast(`${tiles[id].name} added to the next firing`) }, { label: 'Hide from shop', run: () => toast(`${tiles[id].name} hidden`) }]}
          />
        </li>
      ))}
    </ul>
  )
}

export function Choosing() {
  const [chosen, setChosen] = useState(['Ipoh'])
  return (
    <ul aria-label="Warehouses" className="w-full max-w-sm overflow-hidden rounded-xl ring-1 ring-line">
      {['Ipoh', 'Bangkok', 'Tampines'].map((city) => (
        <li key={city} className="border-line not-first:border-t has-data-checked:bg-fill [&>label]:min-h-11 [&>label]:px-4">
          <Checkbox checked={chosen.includes(city)} onCheckedChange={(on) => setChosen(on ? [...chosen, city] : chosen.filter((c) => c !== city))}>{city}</Checkbox>
        </li>
      ))}
    </ul>
  )
}

export function Totals() {
  return (
    <dl className="grid w-full max-w-xs grid-cols-[1fr_auto] gap-y-2">
      <dt className="text-ink-2">1,240 Kinta arc</dt>
      <dd className="text-end">RM6,820</dd>
      <dt className="text-ink-2">Delivery to Tampines</dt>
      <dd className="text-end">RM340</dd>
      <dt className="border-t border-line pt-2 font-[560]">Total</dt>
      <dd className="border-t border-line pt-2 text-end font-[560]">RM7,160</dd>
    </dl>
  )
}
