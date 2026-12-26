import { tr } from '@/lib/i18n'
import type { ReactNode } from 'react'
import { turnAt } from './floor'
import type { TileId } from './tiles'

/** The colours a tile can have. The first is the white of the tin glaze. */
export const colours = [
  { value: '#F6F5EF', label: tr('Tin white') }, { value: '#1F3FB5', label: tr('Cobalt') }, { value: '#A9BFEA', label: tr('Sky') },
  { value: '#86B59C', label: tr('Celadon') }, { value: '#E3A72F', label: tr('Ochre') }, { value: '#8A3B22', label: tr('Iron') },
]

const shapes: Record<TileId, (ink: string) => ReactNode> = {
  kinta: (ink) => <path d="M0 0h28a28 28 0 0 1-28 28zM40 40H26a14 14 0 0 1 14-14z" fill={ink} stroke={ink} />,
  kenanga: (ink) => <path d="M20 0l6 14 14 6-14 6-6 14-6-14L0 20l14-6z" fill={ink} />,
  sireh: (ink) => <path d="M0 0c22 0 40 18 40 40C18 40 0 22 0 0z" fill={ink} />,
  telaga: (ink) => <circle cx="20" cy="20" r="13" fill="none" stroke={ink} strokeWidth="7" />,
  senja: (ink) => <path d="M-2-2h44L-2 42z" fill={ink} />,
  plain: () => <rect width="40" height="40" fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="1.5" />,
}

type Props = {
  shape: TileId
  /** The colour behind, and the colour of the drawing. */
  ground: string
  ink: string
  cols?: number
  rows?: number
  /** Says what the picture shows. Without it, screen readers skip the picture. */
  label?: string
  className?: string
}

/** Any shape in any two colours, laid as a floor. It fills its box and cuts off what doesn't fit. */
export function Pattern({ shape, ground, ink, cols = 1, rows = 1, label, className }: Props) {
  return (
    <svg role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} viewBox={`0 0 ${cols * 40} ${rows * 40}`} preserveAspectRatio="xMidYMid slice" className={className} style={{ background: ground }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        return (
          // Each tile overlaps its neighbour by a hair, so no gap shows between them.
          <svg key={i} x={col * 40 - 0.2} y={row * 40 - 0.2} width="40.4" height="40.4" viewBox="-0.2 -0.2 40.4 40.4">
            <g transform={`rotate(${turnAt(shape, row, col) * 90} 20 20)`}>{shapes[shape](ink)}</g>
          </svg>
        )
      })}
    </svg>
  )
}
