import { type CSSProperties, useState } from 'react'
import { cx } from '@/lib/cx'
import { Floor, turnAt } from './floor'
import { Tile, type TileId } from './tiles'

const cells = (cols: number, rows: number) => Array.from({ length: cols * rows }, (_, i) => ({ i, col: i % cols, row: Math.floor(i / cols) }))
type Props = { tile: TileId; cols?: number; rows?: number; className?: string }
const grid = (cols: number): CSSProperties => ({ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` })

/** Lays itself, tile by tile, from one corner. Change its `key` to lay it again. */
export function LaidFloor({ tile, cols = 8, rows = 4, className }: Props) {
  const [done, setDone] = useState(false)
  // Once the last tile lies still, one drawing takes over, so no hairlines show between them.
  if (done) return <Floor tile={tile} cols={cols} rows={rows} className={cx('block', className)} />
  return (
    <div aria-hidden dir="ltr" className={cx('grid overflow-hidden', className)} style={grid(cols)}>
      {cells(cols, rows).map(({ i, col, row }) => <span key={i} className="lay block" onAnimationEnd={i === cols * rows - 1 ? () => setDone(true) : undefined} style={{ animationDelay: `${(col + row) * 55}ms` }}><Tile id={tile} turn={turnAt(tile, row, col)} className="block w-full" /></span>)}
    </div>
  )
}

/** Turns each tile over to show another pattern, in a wave from one corner. */
export function TurningFloor({ front, back, flipped, cols = 8, rows = 4, className }: Omit<Props, 'tile'> & { front: TileId; back: TileId; flipped: boolean }) {
  return (
    <div aria-hidden dir="ltr" className={cx('grid overflow-hidden', className)} style={grid(cols)}>
      {cells(cols, rows).map(({ i, col, row }) => (
        <span key={i} className="block [perspective:30rem]">
          <span className="relative block transition-transform duration-500 ease-[cubic-bezier(0.3,0,0.2,1)] [transform-style:preserve-3d]" style={{ transform: `rotateY(${flipped ? 180 : 0}deg)`, transitionDelay: `${(col + row) * 45}ms` }}>
            <span className="block [backface-visibility:hidden]"><Tile id={front} turn={turnAt(front, row, col)} className="block w-full" /></span>
            <span className="absolute inset-0 block [backface-visibility:hidden] [transform:rotateY(180deg)]"><Tile id={back} turn={turnAt(back, row, col)} className="block w-full" /></span>
          </span>
        </span>
      ))}
    </div>
  )
}
