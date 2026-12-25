import { useState } from 'react'
import { range } from '@/demo/range'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { count, price } from '@/lib/format'
import { Button } from '@/ui/button'
import { CompareTable } from '@/ui/compare-table'
import { Stars } from '@/ui/rating'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for two to four things people choose between. With more, let them pick which ones to compare first.',
  examples: [
    { show: 'Products', title: 'Tiles side by side', note: 'Best is marked only where more or less is clearly better.', wide: true },
    { show: 'Plans', title: 'Plans', note: 'The frame points at one column. The button inside it says why.', wide: true },
  ],
  options: [
    ['items, getId', 'What to compare, and what makes each one unique.'],
    ['head', 'Draws the top of each column.'],
    ['groups', 'Rows under headings. Each row has a name and a value, and best can be high or low.'],
    ['chosen', 'Puts a frame around one column.'],
    ['differences', 'Lets people hide rows where everything is the same.'],
  ],
}

const facts: Record<'alfama' | 'tejo' | 'rossio', { thick: string; slip: string; frost: boolean; pool: boolean; heavy: number; wait: number }> = {
  alfama: { thick: '11 mm', slip: 'R10', frost: true, pool: false, heavy: 24, wait: 12 },
  tejo: { thick: '11 mm', slip: 'R11', frost: true, pool: true, heavy: 24, wait: 18 },
  rossio: { thick: '14 mm', slip: 'R11', frost: true, pool: false, heavy: 31, wait: 15 },
}
const shown = Object.keys(facts) as (keyof typeof facts)[]
const sales = (id: TileId) => range.find((r) => r.tile === id)

export function Products() {
  return (
    <CompareTable
      label="Three tiles compared" items={shown} getId={(id) => id} differences
      head={(id) => <><Tile id={id} size={64} className="mb-3 rounded-lg" /><span className="block font-[560]">{tiles[id].name}</span></>}
      groups={[
        { name: 'Buying', rows: [
          { name: 'Price', hint: 'Each', value: (id) => tiles[id].price, show: (id) => price(tiles[id].price), best: 'low' },
          { name: 'Ready in', value: (id) => facts[id].wait, show: (id) => `${facts[id].wait} days`, best: 'low' },
          { name: 'Stars', value: (id) => sales(id)?.stars, show: (id) => <><Stars value={sales(id)?.stars ?? 0} size={14} />{sales(id)?.stars}</>, best: 'high' },
        ] },
        { name: 'The tile', rows: [
          { name: 'Fired at', value: (id) => tiles[id].heat, show: (id) => `${count(tiles[id].heat)} °C` },
          { name: 'Thickness', value: (id) => facts[id].thick },
          { name: 'Weight', hint: 'A square metre', value: (id) => facts[id].heavy, show: (id) => `${facts[id].heavy} kg` },
        ] },
        { name: 'Where it can go', rows: [
          { name: 'Grip when wet', value: (id) => facts[id].slip },
          { name: 'Outdoors in frost', value: (id) => facts[id].frost },
          { name: 'In a pool', value: (id) => facts[id].pool },
        ] },
      ]}
    />
  )
}

type Plan = { name: string; month: number; people: number; orders: string; api: boolean; stock: boolean; help: string }
const plans: Plan[] = [
  { name: 'Workshop', month: 0, people: 2, orders: '50 a month', api: false, stock: true, help: 'Email' },
  { name: 'Studio', month: 29, people: 10, orders: '1,000 a month', api: true, stock: true, help: 'Email and chat' },
  { name: 'Factory', month: 99, people: 50, orders: 'No limit', api: true, stock: true, help: 'Phone, day and night' },
]

export function Plans() {
  const [mine, setMine] = useState('Studio')
  return (
    <CompareTable
      label="Plans compared" items={plans} getId={(p) => p.name} chosen={mine}
      head={(p) => (
        <>
          <span className="block font-[560]">{p.name}</span>
          <span className="mt-1 block"><span className="text-xl font-[560]">€{p.month}</span> <span className="text-ink-2">a month</span></span>
          <span className="mt-3 block">{p.name === mine ? <Button look="secondary" disabled className="w-full">Your plan</Button> : <Button look="secondary" aria-label={`Choose ${p.name}`} className="w-full" onClick={() => { setMine(p.name); toast(`You are on ${p.name} now`) }}>Choose</Button>}</span>
        </>
      )}
      groups={[
        { name: 'Every day', rows: [{ name: 'People', value: (p) => p.people }, { name: 'Orders', value: (p) => p.orders }, { name: 'Stock counts', value: (p) => p.stock }] },
        { name: 'More', rows: [{ name: 'Connect other apps', value: (p) => p.api }, { name: 'Help', value: (p) => p.help }] },
      ]}
    />
  )
}
