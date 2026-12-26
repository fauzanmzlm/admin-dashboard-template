import { PlusIcon, XIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { orders } from '@/demo/data'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { money } from '@/lib/format'
import { useMoves } from '@/lib/motion'
import { Button } from '@/ui/button'
import { Segments } from '@/ui/segments'
import { Select } from '@/ui/select'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when a list changes while someone looks at it: they sorted it, filtered it, or something new came in. Leave it out for lists of hundreds, and when someone moves to another page of a table.',
  examples: [
    { show: 'Orders', title: 'Sort, add and remove', note: 'Try pressing twice in a row. Rows carry on from where they are.' },
    { show: 'Shelf', title: 'Filter a shelf', note: 'The same helper, with things side by side.' },
    { show: 'Heats', title: 'Rows of a table', note: 'With swap switched on, rows change places and new ones simply appear. Orders and every data table in this template use it.' },
  ],
  options: [
    ['useMoves()', 'Gives a ref for the box. Put it on the list, and make the list relative.'],
    ['data-move', 'Goes on each child, with an id that stays the same.', 'the child doesn’t move'],
    ['swap', 'For tables. Rows only change places.', 'new ones fade in, removed ones fade out'],
  ],
}

export function Orders() {
  const [by, setBy] = useState('newest')
  const [list, setList] = useState(() => orders.slice(0, 5))
  const box = useMoves<HTMLUListElement>()
  const sorted = list.toSorted((a, b) => (by === 'total' ? b.total - a.total : by === 'name' ? a.customer.localeCompare(b.customer) : b.id.localeCompare(a.id)))
  const next = orders.find((o) => !list.includes(o))
  return (
    <div className="w-full max-w-lg">
      <div className="mb-3 flex items-end justify-between gap-3">
        <Select hideLabel className="w-44" label="Sort by" value={by} onChange={setBy} options={[{ value: 'newest', label: 'Newest first' }, { value: 'total', label: 'Largest first' }, { value: 'name', label: 'By customer' }]} />
        <Button look="secondary" disabled={!next || list.length > 7} onClick={() => next && setList([...list, next])}><PlusIcon aria-hidden />Add order</Button>
      </div>
      <ul ref={box} aria-label="Orders" className="relative">
        {sorted.map((o) => (
          <li key={o.id} data-move={o.id} className="flex items-center gap-3 border-b border-line bg-bg py-2">
            <Tile id={o.tile} size={32} className="rounded-md" />
            <span className="min-w-0 flex-1 truncate font-[560]">{o.customer}</span>
            <span>{money(o.total)}</span>
            <Button look="quiet" size="small" icon aria-label={`Remove ${o.customer}, order ${o.id}`} onClick={() => setList(list.filter((x) => x !== o))}><XIcon aria-hidden /></Button>
          </li>
        ))}
      </ul>
    </div>
  )
}

const shades: Record<string, TileId[]> = { all: tileIds, blue: ['kinta', 'kenanga', 'telaga'], warm: ['kenanga', 'senja'], calm: ['sireh', 'plain'] }

export function Shelf() {
  const [shade, setShade] = useState('all')
  const box = useMoves<HTMLUListElement>()
  return (
    <div className="grid w-full justify-items-center gap-6">
      <Segments label="Colours" value={shade} onChange={setShade} options={[{ value: 'all', label: 'All' }, { value: 'blue', label: 'Blue' }, { value: 'warm', label: 'Warm' }, { value: 'calm', label: 'Calm' }]} />
      <ul ref={box} aria-label="Tiles" className="relative grid w-full max-w-md grid-cols-3 gap-4 sm:min-h-72">
        {shades[shade]?.map((id) => <li key={id} data-move={id} className="self-start"><Tile id={id} className="w-full rounded-xl" /><p className="mt-1.5 text-center text-[0.8125rem]">{tiles[id].name}</p></li>)}
      </ul>
    </div>
  )
}

export function Heats() {
  const [up, setUp] = useState(true)
  const rows = useMoves<HTMLTableSectionElement>({ swap: true })
  const list = tileIds.toSorted((a, b) => (tiles[a].heat - tiles[b].heat) * (up ? 1 : -1))
  return (
    <div className="w-full max-w-sm">
      <Button look="secondary" size="small" className="mb-2" onClick={() => setUp(!up)}>{up ? 'Hottest first' : 'Coolest first'}</Button>
      <table className="w-full">
        <thead><tr className="border-b border-line text-ink-2"><th scope="col" className="py-2 text-start font-[450]">Tile</th><th scope="col" className="text-end font-[450]">Fired at</th></tr></thead>
        <tbody ref={rows}>{list.map((id) => <tr key={id} data-move={id} className="border-b border-line"><td className="py-2 font-[560]">{tiles[id].name}</td><td className="text-end">{tiles[id].heat} °C</td></tr>)}</tbody>
      </table>
    </div>
  )
}
