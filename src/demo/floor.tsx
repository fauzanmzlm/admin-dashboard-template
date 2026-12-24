import type { ReactNode } from 'react'
import { type TileId, tiles } from './tiles'

/** How each tile is turned, so neighbours meet in a pattern. */
const lay: Partial<Record<TileId, (row: number, col: number) => number>> = {
  alfama: (r, c) => (r % 2 ? 3 - (c % 2) : c % 2),
  tejo: (r, c) => (r + c) % 2,
  forno: (r, c) => (r % 2 ? 3 - (c % 2) : c % 2),
}
export const turnAt = (tile: TileId, row: number, col: number) => lay[tile]?.(row, col) ?? 0

type Props = { tile: TileId; cols: number; rows: number; className?: string; children?: ReactNode }

/** Tiles laid side by side as one drawing. It fills its box and cuts off what doesn't fit. */
export function Floor({ tile, cols, rows, className, children }: Props) {
  return (
    <svg aria-hidden viewBox={`0 0 ${cols * 40} ${rows * 40}`} preserveAspectRatio="xMidYMid slice" className={className} style={{ background: tiles[tile].ground }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        return (
          // Each tile overlaps its neighbour by a hair, so no gap shows between them.
          <svg key={i} x={col * 40 - 0.2} y={row * 40 - 0.2} width="40.4" height="40.4" viewBox="-0.2 -0.2 40.4 40.4">
            <g transform={`rotate(${turnAt(tile, row, col) * 90} 20 20)`}>{tiles[tile].art}</g>
          </svg>
        )
      })}
      {children}
    </svg>
  )
}
