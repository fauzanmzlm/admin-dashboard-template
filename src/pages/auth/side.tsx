import { useState } from 'react'
import { type TileId, Tile, tiles } from '@/demo/tiles'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'

const patterns: { tile: TileId; turn: (row: number, col: number) => number }[] = [
  { tile: 'kinta', turn: (r, c) => (r % 2 ? 3 - (c % 2) : c % 2) },
  { tile: 'sireh', turn: (r, c) => (r + c) % 2 },
  { tile: 'senja', turn: (r, c) => (r % 2 ? 3 - (c % 2) : c % 2) },
]

/** What sits beside the sign-in form. Press a tile to turn it. Swap all of this for your own picture. */
export function Side({ start = 0 }: { start?: number }) {
  const [which, setWhich] = useState(start)
  const [turns, setTurns] = useState<Record<number, number>>({})
  const pattern = patterns[which % patterns.length] as (typeof patterns)[number]
  const cols = 8
  return (
    <div style={{ background: tiles[pattern.tile].ground }} className="relative min-h-0 overflow-hidden max-lg:h-36 lg:h-dvh">
      <div className="grid w-full grid-cols-8">
        {Array.from({ length: cols * 14 }, (_, i) => (
          <span key={i} aria-hidden onClick={() => setTurns((t) => ({ ...t, [i]: (t[i] ?? 0) + 1 }))} className="-m-[0.5px] block cursor-pointer select-none [&_svg]:transition-transform [&_svg]:duration-300">
            <Tile bare id={pattern.tile} turn={pattern.turn(Math.floor(i / cols), i % cols) + (turns[i] ?? 0)} className="block w-full" />
          </span>
        ))}
      </div>
      <Button
        look="secondary"
        className="absolute end-4 bottom-4"
        onClick={() => {
          setTurns({})
          setWhich(which + 1)
        }}
      >
        {tr('Change pattern')}
      </Button>
    </div>
  )
}
