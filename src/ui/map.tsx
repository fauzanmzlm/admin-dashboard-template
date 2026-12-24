import type { ReactNode } from 'react'

type Shapes = { width: number; height: number; shapes: Record<string, { d: string; at: number[] }> }

type Props = {
  map: Shapes
  /** Read out in place of the picture. */
  label: string
  /** A colour for each country. The rest stay grey. */
  colour?: (country: string) => string | undefined
  onPoint?: (country?: string) => void
  /** Sits on top, in the map's own units. */
  children?: ReactNode
}

/** A flat map drawn in the page. It needs no map service, so it works offline. */
export function CountryMap({ map, label, colour, onPoint, children }: Props) {
  return (
    <svg viewBox={`0 0 ${map.width} ${map.height}`} role="img" aria-label={label} className="block w-full" onPointerLeave={() => onPoint?.()}>
      <g stroke="var(--panel)" strokeWidth={0.7} strokeLinejoin="round">
        {Object.entries(map.shapes).map(([name, { d }]) => (
          <path key={name} d={d} style={{ fill: colour?.(name) ?? 'var(--fill-strong)' }} className="transition-[fill] duration-150" onPointerEnter={onPoint && (() => onPoint(name))} />
        ))}
      </g>
      {children}
    </svg>
  )
}
