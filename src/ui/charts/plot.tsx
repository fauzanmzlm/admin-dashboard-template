import { type KeyboardEvent, type PointerEvent, type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { ticks } from '@/lib/chart-math'
import { useSettings } from '@/lib/settings'
import { ChartFrame, type Numbers, short, TALL, Tip } from './frame'

/** The size of a box on the screen, kept up to date. */
export function useSize<T extends HTMLElement>() {
  const box = useRef<T>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight })
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return [box, size] as const
}

/** Which part people point at, or reach with the arrow keys. */
export function useParts(count: number, rtl = false) {
  const [at, setAt] = useState<number>()
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[e.key]
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? count - 1 : step === undefined ? undefined : at === undefined ? 0 : Math.min(count - 1, Math.max(0, at + step))
    if (e.key === 'Escape') setAt(undefined)
    if (to === undefined) return
    e.preventDefault()
    setAt(to)
  }
  return { at: at === undefined || at < count ? at : undefined, setAt, keys: { tabIndex: 0, onKeyDown, onFocus: () => at === undefined && setAt(0), onBlur: () => setAt(undefined) } }
}

export type Place = {
  /** The middle of a column. */
  x: (i: number) => number
  y: (value: number) => number
  /** How much room each column has. */
  band: number
  /** The column people point at. */
  at?: number
}
type Row = { name: string; value: string; colour?: string }
type Props = {
  label: string
  /** One for each column. */
  names: string[]
  /** The lowest and highest value to fit in. */
  range: [number, number]
  height?: number
  format?: (n: number) => string
  /** What the card beside a column says. */
  tip: (i: number) => Row[]
  numbers: Numbers
  legend?: { name: string; colour: string; hollow?: boolean; dashed?: boolean }[]
  tools?: boolean
  /** Writes every name, on more lines if needed. On a narrow screen the chart then scrolls sideways. */
  every?: boolean
  /** SVG, drawn between the grid and the card. */
  children: (place: Place) => ReactNode
}

const TOP = 10
const SIDE = 48
const lines = (name: string, room: number) => {
  const out: string[] = []
  for (const word of name.split(' ')) {
    const last = out.at(-1)
    if (last !== undefined && (last.length + word.length + 1) * 6.4 <= room) out[out.length - 1] = `${last} ${word}`
    else out.push(word)
  }
  return out
}

function Drawing({ label, names, range, height, format = short, tip, every, children }: Omit<Props, 'numbers' | 'legend' | 'tools' | 'height'> & { height: string | number }) {
  const [{ dir }] = useSettings()
  const rtl = dir === 'rtl'
  const [box, size] = useSize<HTMLDivElement>()
  const { at, setAt, keys } = useParts(names.length, rtl)
  const width = Math.max(size.width, every ? names.length * 62 + SIDE : 0)
  const band = Math.max(1, (width - SIDE - 4) / names.length)
  const written = names.map((n) => (every ? lines(n, band) : [n]))
  const foot = 12 + Math.max(1, ...written.map((w) => w.length)) * 15
  const marks = ticks(range)
  const [low, high] = [marks[0] ?? 0, marks.at(-1) ?? 1]
  const bottom = size.height - foot
  const y = (value: number) => bottom - ((value - low) / (high - low)) * (bottom - TOP)
  const x = (i: number) => (rtl ? width - SIDE - (i + 0.5) * band : SIDE + (i + 0.5) * band)
  // Leaves out names that would touch.
  const skip = every ? 1 : Math.ceil((Math.max(...names.map((n) => n.length)) * 6.6 + 10) / band)
  const point = (e: PointerEvent<HTMLElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left
    const i = Math.floor((rtl ? width - SIDE - px : px - SIDE) / band)
    setAt(i >= 0 && i < names.length ? i : undefined)
  }
  const rows = at === undefined ? undefined : tip(at)
  const start = at === undefined ? 0 : x(at)
  return (
    <div ref={box} dir="ltr" className="relative w-full overflow-x-auto overflow-y-hidden" style={{ height }}>
      {size.width > 0 && (
        <div role="application" aria-label={label} {...keys} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(undefined)} className="relative h-full rounded-lg -outline-offset-2" style={{ width }}>
          <svg aria-hidden width={width} height={size.height} className="block">
            {marks.map((m) => (
              <g key={m}>
                <line x1={rtl ? 0 : SIDE} x2={rtl ? width - SIDE : width} y1={y(m)} y2={y(m)} stroke={m === Math.max(0, low) ? 'var(--edge)' : 'var(--line)'} />
                <text x={rtl ? width - SIDE + 8 : SIDE - 8} y={y(m)} dy="0.32em" textAnchor={rtl ? 'start' : 'end'} fontSize={12} fill="var(--ink-3)">{format(m)}</text>
              </g>
            ))}
            {at !== undefined && <rect x={x(at) - band / 2} y={TOP} width={band} height={bottom - TOP} fill="var(--fill)" />}
            {written.map((words, i) => i % skip === 0 && (
              <text key={i} textAnchor="middle" fontSize={12} fill="var(--ink-3)">{words.map((w, n) => <tspan key={n} x={x(i)} y={bottom + 18 + n * 15}>{w}</tspan>)}</text>
            ))}
            {children({ x, y, band, at })}
          </svg>
          {rows && at !== undefined && (
            <div data-no-picture dir={dir} className="pointer-events-none absolute top-1 z-1 w-max max-w-60" style={start < width / 2 ? { left: start + band / 2 + 4 } : { right: width - start + band / 2 + 4 }}>
              <Tip title={names[at]} rows={rows} />
            </div>
          )}
          <p aria-live="polite" className="sr-only">{rows && at !== undefined ? `${names[at]}. ${rows.map((r) => `${r.name}: ${r.value}`).join(', ')}` : ''}</p>
        </div>
      )}
    </div>
  )
}

/** The base for charts drawn column by column: a scale, names, a card, and the arrow keys. */
export function Plot({ numbers, legend, tools, height = 280, ...rest }: Props) {
  return (
    <ChartFrame label={rest.label} {...{ numbers, legend, tools }}>
      {(tall) => <Drawing {...rest} height={tall ? TALL : height} />}
    </ChartFrame>
  )
}
