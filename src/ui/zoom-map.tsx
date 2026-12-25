import { CornersInIcon, MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import type { Spot } from '@/lib/place'
import { useSettings } from '@/lib/settings'
import { Button } from './button'

type Shapes = { width: number; height: number; shapes: Record<string, { d: string; at: number[]; wide: number }> }
type View = { x: number; y: number; zoom: number }
type Props = {
  map: Shapes
  /** Says what the map shows. */
  label: string
  /** The map opens so that all of these fit. */
  fit: Spot[]
  /** Moves here when it changes. */
  target?: Spot
  colour?: (country: string) => string | undefined
  /** Lines, in the map's own units. */
  lines?: ReactNode
  /** Pins and cards. `at` gives the place of a spot in pixels. */
  children?: (at: (spot: Spot) => { left: number; top: number }, zoom: number, show: (spots: Spot[]) => void) => ReactNode
  className?: string
}

const MOST = 9

/** A map to drag and zoom. It is drawn in the page, so there is no map service, key or bill. */
export function ZoomMap({ map, label, fit, target, colour, lines, children, className = 'h-105' }: Props) {
  const [{ dir }] = useSettings()
  const box = useRef<HTMLDivElement>(null)
  const fingers = useRef(new Map<number, { x: number; y: number }>())
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [view, setView] = useState<View>()
  const [moving, setMoving] = useState(false)

  const least = Math.max(size.w / map.width, size.h / map.height)
  const keep = (v: View): View => {
    const zoom = Math.min(MOST, Math.max(least, v.zoom))
    const [w, h] = [size.w / zoom / 2, size.h / zoom / 2]
    return { zoom, x: Math.min(map.width - w, Math.max(w, v.x)), y: Math.min(map.height - h, Math.max(h, v.y)) }
  }
  const around = (spots: Spot[]): View => {
    const [xs, ys] = [spots.map((s) => s[0]), spots.map((s) => s[1])]
    const [l, r, t, b] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    return keep({ x: (l + r) / 2, y: (t + b) / 2, zoom: Math.min(MOST * 0.7, (size.w - 90) / Math.max(1, r - l), (size.h - 90) / Math.max(1, b - t)) })
  }
  const now = view ? keep(view) : around(fit)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const watch = new ResizeObserver(([e]) => e && setSize({ w: e.contentRect.width, h: e.contentRect.height }))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  // Zooms on the point under the pointer, so it stays where it is.
  const zoomAt = (by: number, px = size.w / 2, py = size.h / 2) => {
    const zoom = Math.min(MOST, Math.max(least, now.zoom * by))
    const [dx, dy] = [px - size.w / 2, py - size.h / 2]
    setView(keep({ zoom, x: now.x + dx / now.zoom - dx / zoom, y: now.y + dy / now.zoom - dy / zoom }))
  }
  const wheel = useRef(zoomAt)
  useEffect(() => {
    wheel.current = zoomAt
  })
  useEffect(() => {
    const el = box.current
    // A plain scroll still moves the page. Holding Ctrl or Cmd, or pinching, zooms the map.
    const turn = (e: WheelEvent) => {
      if (!el || !(e.ctrlKey || e.metaKey)) return
      e.preventDefault()
      const { left, top } = el.getBoundingClientRect()
      wheel.current(Math.exp(-e.deltaY / 200), e.clientX - left, e.clientY - top)
    }
    el?.addEventListener('wheel', turn, { passive: false })
    return () => el?.removeEventListener('wheel', turn)
  }, [])

  const key = target?.join()
  const [seen, setSeen] = useState(key)
  if (key !== seen) {
    setSeen(key)
    if (target) setView(keep({ x: target[0], y: target[1], zoom: Math.max(now.zoom, least * 1.8) }))
  }

  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest('button, a, [data-card]')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    setMoving(true)
  }
  const move = (e: PointerEvent) => {
    const old = fingers.current.get(e.pointerId)
    if (!old) return
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1]
    const spot = { x: e.clientX, y: e.clientY }
    fingers.current.set(e.pointerId, spot)
    if (other) {
      const { left = 0, top = 0 } = box.current?.getBoundingClientRect() ?? {}
      const gap = (a: typeof spot) => Math.hypot(a.x - other.x, a.y - other.y)
      zoomAt(gap(spot) / Math.max(1, gap(old)), (spot.x + other.x) / 2 - left, (spot.y + other.y) / 2 - top)
    } else setView(keep({ ...now, x: now.x - (spot.x - old.x) / now.zoom, y: now.y - (spot.y - old.y) / now.zoom }))
  }
  const up = (e: PointerEvent) => {
    fingers.current.delete(e.pointerId)
    if (!fingers.current.size) setMoving(false)
  }
  const press = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return
    const step = 60 / now.zoom
    const go: Record<string, () => void> = {
      ArrowLeft: () => setView(keep({ ...now, x: now.x - step })), ArrowRight: () => setView(keep({ ...now, x: now.x + step })),
      ArrowUp: () => setView(keep({ ...now, y: now.y - step })), ArrowDown: () => setView(keep({ ...now, y: now.y + step })),
      '+': () => zoomAt(1.5), '=': () => zoomAt(1.5), '-': () => zoomAt(1 / 1.5), '0': () => setView(undefined),
    }
    const act = go[e.key]
    if (!act) return
    e.preventDefault()
    act()
  }

  const at = ([x, y]: Spot) => ({ left: size.w / 2 + (x - now.x) * now.zoom, top: size.h / 2 + (y - now.y) * now.zoom })
  return (
    <div
      ref={box}
      role="group"
      aria-label={tr('{label}. Arrow keys move the map, plus and minus zoom.', { label })}
      tabIndex={0}
      dir="ltr"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={press}
      className={cx('relative w-full touch-pan-y overflow-hidden rounded-lg bg-side select-none', moving ? 'cursor-grabbing' : 'cursor-grab', className)}
    >
      {size.w > 0 && (
        <>
          <svg aria-hidden width={size.w} height={size.h} className="absolute inset-0">
            <g transform={`translate(${size.w / 2} ${size.h / 2}) scale(${now.zoom}) translate(${-now.x} ${-now.y})`}>
              <g stroke="var(--side)" strokeWidth={1} strokeLinejoin="round">
                {Object.entries(map.shapes).map(([name, { d }]) => <path key={name} d={d} vectorEffect="non-scaling-stroke" style={{ fill: colour?.(name) ?? 'var(--fill-strong)' }} />)}
              </g>
              {lines}
            </g>
          </svg>
          <div aria-hidden className="pointer-events-none text-xs font-[450] text-ink-2">
            {Object.entries(map.shapes).map(([name, s]) => (s.wide * now.zoom > name.length * 11 ? <span key={name} className="absolute -translate-1/2 whitespace-nowrap" style={at([s.at[0] ?? 0, s.at[1] ?? 0])}>{name}</span> : null))}
          </div>
          <div>{children?.(at, now.zoom, (spots) => setView(around(spots)))}</div>
        </>
      )}
      <div dir={dir} className="absolute end-3 bottom-3 grid gap-1">
        <Button look="secondary" icon aria-label={tr('Zoom in')} disabled={now.zoom >= MOST} onClick={() => zoomAt(1.6)}><PlusIcon aria-hidden /></Button>
        <Button look="secondary" icon aria-label={tr('Zoom out')} disabled={now.zoom <= least} onClick={() => zoomAt(1 / 1.6)}><MinusIcon aria-hidden /></Button>
        <Button look="secondary" icon aria-label={tr('Show everything')} onClick={() => setView(undefined)}><CornersInIcon aria-hidden /></Button>
      </div>
    </div>
  )
}

/** A pin that opens something. Its point sits on the spot. */
export function Pin({ name, style, active, onClick, children }: { name: string; style: { left: number; top: number }; active?: boolean; onClick?: () => void; children?: ReactNode }) {
  return (
    <button type="button" aria-label={name} aria-pressed={active} onClick={onClick} style={style} className={cx('absolute grid h-8 min-w-8 -translate-x-1/2 -translate-y-[calc(100%+6px)] cursor-pointer place-items-center rounded-lg px-1.5 text-[0.8125rem] font-[560] shadow-pop after:absolute after:top-full after:left-1/2 after:-mt-1 after:size-2 after:-translate-x-1/2 after:rotate-45 after:bg-inherit [&_svg]:size-4', active ? 'z-2 bg-act text-on-act' : 'bg-pop text-ink hover:z-1')}>
      {children}
    </button>
  )
}
