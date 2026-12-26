import type { ReactNode } from 'react'

const cobalt = '#1F3FB5'
const ochre = '#E3A72F'
const celadon = '#86B59C'
const iron = '#8A3B22'
const tin = '#F6F5EF'
const sky = '#A9BFEA'

/** Every product. `ink` is the theme colour used for this tile in charts and schedules. */
export const tiles = {
  kinta: {
    name: 'Kinta arc', price: 5.5, heat: 980, hours: 5.5, ink: 'var(--chart-1)', turns: true,
    ground: tin, art: <path d="M0 0h28a28 28 0 0 1-28 28zM40 40H26a14 14 0 0 1 14-14z" fill={cobalt} stroke={cobalt} />,
  },
  kenanga: {
    name: 'Kenanga star', price: 7.2, heat: 1040, hours: 8, ink: 'var(--chart-2)', turns: false,
    ground: cobalt, art: <path d="M20 0l6 14 14 6-14 6-6 14-6-14L0 20l14-6z" fill={ochre} />,
  },
  sireh: {
    name: 'Sireh leaf', price: 6.7, heat: 1180, hours: 8.25, ink: 'var(--chart-3)', turns: true,
    ground: tin, art: <path d="M0 0c22 0 40 18 40 40C18 40 0 22 0 0z" fill={celadon} />,
  },
  telaga: {
    name: 'Telaga ring', price: 6.4, heat: 1120, hours: 9.5, ink: 'var(--chart-1)', turns: false,
    ground: sky, art: <circle cx="20" cy="20" r="13" fill="none" stroke={cobalt} strokeWidth="7" />,
  },
  senja: {
    name: 'Senja split', price: 6.8, heat: 1060, hours: 6.5, ink: 'var(--chart-4)', turns: true,
    ground: ochre, art: <path d="M-2-2h44L-2 42z" fill={iron} />,
  },
  plain: {
    name: 'Plain tin', price: 3.1, heat: 960, hours: 3.25, ink: 'var(--edge)', turns: false,
    ground: tin, art: <rect width="40" height="40" fill={tin} stroke="#D9D5C6" strokeWidth="2.5" />,
  },
} satisfies Record<string, { name: string; price: number; heat: number; hours: number; ink: string; turns: boolean; ground: string; art: ReactNode }>

export type TileId = keyof typeof tiles
export const tileIds = Object.keys(tiles) as TileId[]

type TileProps = {
  id: TileId
  size?: number
  /** Quarter turns. Set it when tiles sit side by side, so they overlap slightly. */
  turn?: number
  /** Leaves out the background, for a wall that paints it once. Shapes then join without hairlines. */
  bare?: boolean
  className?: string
}

export function Tile({ id, size, turn, bare, className }: TileProps) {
  const { ground, art } = tiles[id]
  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
      style={turn === undefined ? undefined : { transform: `rotate(${turn * 90}deg) scale(1.02)` }}
    >
      {!bare && <rect x="-2" y="-2" width="44" height="44" fill={ground} />}
      {art}
    </svg>
  )
}
