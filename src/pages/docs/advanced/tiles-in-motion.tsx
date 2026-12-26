import { ArrowClockwiseIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { LaidFloor, TurningFloor } from '@/demo/living-floor'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { Button } from '@/ui/button'
import { Segments } from '@/ui/segments'
import { Strip } from '@/ui/strip'
import type { Page } from '../types'

export const page: Page = {
  when: 'These carry the character of the brand, so use one on a page and leave the rest calm. They suit a landing page, a sign-in screen or an empty state, not a table.',
  examples: [
    { show: 'Laying', title: 'A floor that lays itself', note: 'It starts in one corner, the way a tiler does.' },
    { show: 'Turning', title: 'A pattern that turns over' },
    { show: 'Drifting', title: 'A strip that drifts past', note: 'It stops while you point at it, and the button stops it for good. With less motion switched on, it stands still.', wide: true },
  ],
  options: [
    ['LaidFloor', 'Takes a tile, cols and rows. Change its key to lay it again.', '8 by 4'],
    ['TurningFloor', 'Takes front and back tiles, and flipped to show the back.'],
    ['Strip', 'Takes a label, and seconds for one round.', '40 seconds'],
  ],
}

export function Laying() {
  const [tile, setTile] = useState<TileId>('kinta')
  const [again, setAgain] = useState(0)
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-5">
      <LaidFloor key={`${tile}${again}`} tile={tile} className="w-full rounded-xl bg-fill" />
      <div className="flex flex-wrap justify-center gap-3">
        <Segments label="Tile" value={tile} onChange={setTile} options={(['kinta', 'sireh', 'senja'] as const).map((id) => ({ value: id as TileId, label: tiles[id].name }))} />
        <Button look="secondary" onClick={() => setAgain(again + 1)}><ArrowClockwiseIcon aria-hidden />Lay it again</Button>
      </div>
    </div>
  )
}

export function Turning() {
  const [flipped, setFlipped] = useState(false)
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-5">
      <TurningFloor front="telaga" back="kenanga" flipped={flipped} className="w-full rounded-xl" />
      <Button look="secondary" onClick={() => setFlipped(!flipped)}>Show {flipped ? tiles.telaga.name : tiles.kenanga.name}</Button>
    </div>
  )
}

export function Drifting() {
  return (
    <Strip label="the tile strip" className="rounded-xl">
      {[0, 1].flatMap((n) => tileIds.map((id) => <Tile key={`${n}${id}`} id={id} size={112} className="block shrink-0" />))}
    </Strip>
  )
}
