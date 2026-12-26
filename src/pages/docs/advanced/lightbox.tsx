import { useState } from 'react'
import { type TileId, tiles } from '@/demo/tiles'
import { Lightbox, type Picture } from '@/ui/lightbox'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when people want to look closely, such as at a product or a photo of damage. Always say how many pictures there are.',
  examples: [{ show: 'Floors', title: 'Gallery', note: 'Press a picture. Arrow keys move, and double-click zooms.', wide: true }],
  options: [
    ['pictures', 'Each needs alt text. The caption is optional.'],
    ['at', 'Which picture is open, counted from 0.', 'it is closed'],
    ['onChange', 'Gets the next number, or nothing when it closes.'],
  ],
}

const floors: { id: TileId; where: string; turns: (x: number, y: number) => number }[] = [
  { id: 'kinta', where: 'Hotel Bayu, lobby', turns: (x, y) => (x + y) % 4 },
  { id: 'kenanga', where: 'Northam Bakery, counter', turns: () => 0 },
  { id: 'sireh', where: 'Studio Yusof, courtyard', turns: (x, y) => (x % 2 ? 1 : 0) + (y % 2 ? 2 : 0) },
  { id: 'senja', where: 'Our showroom in Kuala Lumpur', turns: (x, y) => (x % 2) + 2 * (y % 2) },
]

/** A floor drawn from one tile, so the demo needs no photos. Use an <img> here instead. */
function Floor({ id, turns }: Pick<(typeof floors)[number], 'id' | 'turns'>) {
  return (
    <svg viewBox="0 0 320 240" aria-hidden className="block size-full" style={{ background: tiles[id].ground }}>
      {Array.from({ length: 48 }, (_, i) => {
        const [x, y] = [i % 8, Math.floor(i / 8)]
        return <g key={i} transform={`translate(${x * 40} ${y * 40}) rotate(${turns(x, y) * 90} 20 20)`}>{tiles[id].art}</g>
      })}
    </svg>
  )
}

export function Floors() {
  const [at, setAt] = useState<number>()
  const pictures: Picture[] = floors.map((f) => ({
    alt: `Floor laid with ${tiles[f.id].name}`,
    show: <Floor {...f} />,
    caption: <><p className="font-[560]">{tiles[f.id].name}</p><p className="text-ink-2">{f.where}</p></>,
  }))
  return (
    <>
      <ul className="grid w-full grid-cols-2 gap-3 lg:grid-cols-4">
        {floors.map((f, i) => (
          <li key={f.id}>
            <button type="button" aria-label={`Open ${tiles[f.id].name}, ${f.where}`} onClick={() => setAt(i)} className="block aspect-4/3 w-full cursor-zoom-in overflow-hidden rounded-xl"><Floor {...f} /></button>
          </li>
        ))}
      </ul>
      <Lightbox pictures={pictures} at={at} onChange={setAt} />
    </>
  )
}
