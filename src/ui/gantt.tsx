import { type CSSProperties, type KeyboardEvent, type PointerEvent as Press, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { addDays, daysBetween, monthName, monthOf, shortDate, weekday } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { clashes, type Linked, span } from '@/lib/projects'
import { useSettings } from '@/lib/settings'
import { swallowClick } from '@/lib/swallow-click'

export type GanttTask = Linked & { name: string; /** A theme colour, such as var(--chart-2). */ colour?: string }
type Props<T extends GanttTask> = {
  label: string
  tasks: T[]
  today: string
  /** How close to look. `days` shows every date. */
  zoom?: 'days' | 'weeks'
  onOpen: (task: T) => void
  /** Lets people drag a bar, or its end. With the keyboard, Alt and the arrow keys move it, and Shift as well changes the end. */
  onChange?: (task: T, days: { from: string; to: string }) => void
  /** What stands under a name, such as who does it. */
  note?: (task: T) => ReactNode
  className?: string
}

const row = 52
const top = 56
const bar = 22
const widths = { days: 30, weeks: 11 }

/** Tasks as bars on a calendar, with lines to what they wait for. */
export function Gantt<T extends GanttTask>({ label, tasks, today, zoom = 'days', onOpen, onChange, note, className = 'max-h-160' }: Props<T>) {
  const [{ dir }] = useSettings()
  const wide = widths[zoom]
  const { from, days } = useMemo(() => span(tasks, today), [tasks, today])
  const box = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<{ id: string; from: string; to: string }>()
  const stop = useRef<AbortController>(undefined)
  useEffect(() => () => stop.current?.abort(), [])

  const x = (day: string) => daysBetween(from, day) * wide
  const side = dir === 'rtl' ? -1 : 1
  // Opens with today in sight, and stays in place when an earlier task adds a week at the start.
  const was = useRef<{ from: string; wide: number }>(undefined)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    if (was.current?.wide === wide) el.scrollLeft += side * daysBetween(from, was.current.from) * wide
    else el.scrollLeft = side * Math.max(0, x(today) - wide * 5)
    was.current = { from, wide }
  }, [from, wide])

  const now = tasks.map((t) => (drag?.id === t.id ? { ...t, ...drag } : t))
  const place = new Map(now.map((t, i) => [t.id, { t, i }]))
  const moved = (t: Linked, by: number, end: boolean) => (end ? { from: t.from, to: addDays(t.to, Math.max(by, -daysBetween(t.from, t.to))) } : { from: addDays(t.from, by), to: addDays(t.to, by) })

  /** Only with a mouse, so a finger can scroll. */
  const grab = (e: Press<HTMLElement>, task: T) => {
    if (!onChange || e.pointerType !== 'mouse' || e.button !== 0) return
    const end = !!(e.target as HTMLElement).dataset.end
    const start = e.clientX + (box.current?.scrollLeft ?? 0)
    let to: { from: string; to: string } | undefined
    stop.current?.abort()
    const done = new AbortController()
    stop.current = done
    const finish = () => {
      done.abort()
      setDrag(undefined)
      if (to) swallowClick()
    }
    const options = { signal: done.signal }
    window.addEventListener('pointermove', (m) => {
      const el = box.current
      const area = el?.getBoundingClientRect()
      if (!el || !area) return
      const gone = m.clientX + el.scrollLeft - start
      if (!to && Math.abs(gone) < 5) return
      if (m.clientX > area.right - 24) el.scrollLeft += 8
      else if (m.clientX < area.left + 24) el.scrollLeft -= 8
      to = moved(task, side * Math.round(gone / wide), end)
      setDrag({ id: task.id, ...to })
    }, options)
    window.addEventListener('pointerup', () => {
      finish()
      if (to && (to.from !== task.from || to.to !== task.to)) onChange(task, to)
    }, options)
    window.addEventListener('pointercancel', finish, options)
    window.addEventListener('keydown', (k) => {
      if (k.key !== 'Escape') return
      to ??= { from: task.from, to: task.to }
      finish()
    }, options)
  }
  const nudge = (e: KeyboardEvent, task: T) => {
    if (!onChange || !e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    e.preventDefault()
    const next = moved(task, (e.key === 'ArrowRight' ? 1 : -1) * side, e.shiftKey)
    if (next.from !== task.from || next.to !== task.to) onChange(task, next)
  }

  const months = Array.from({ length: days }, (_, i) => addDays(from, i)).filter((d, i) => !i || d === monthOf(d))
  const marks = Array.from({ length: days }, (_, i) => addDays(from, i)).filter((d) => zoom === 'days' || !weekday(d))
  const high = now.length * row
  const lines = now.flatMap((t) => t.after.flatMap((id) => {
    const first = place.get(id)
    const second = place.get(t.id)
    if (!first || !second) return []
    const [x1, y1, x2, y2] = [x(first.t.to) + wide, first.i * row + row / 2, x(t.from), second.i * row + row / 2]
    // Goes out at the end of the first, down or up between the rows, and in at the start of the next.
    const half = y1 < y2 ? y2 - row / 2 : y2 + row / 2
    const path = x2 - x1 >= 12 ? `M${x1} ${y1}H${x2 - 6}V${y2}H${x2}` : `M${x1} ${y1}h6V${half}H${x2 - 7}V${y2}H${x2}`
    return [{ id: `${id} ${t.id}`, path, x2, y2, bad: first.t.to >= t.from }]
  }))
  const at = (day: string, extra?: CSSProperties): CSSProperties => ({ insetInlineStart: x(day), ...extra })

  return (
    <div ref={box} role="region" aria-label={label} tabIndex={0} className={cx('relative w-full overflow-auto rounded-xl bg-panel ring-1 ring-line [--names:8.5rem] -outline-offset-2 sm:[--names:15rem]', className)}>
      <div className="relative" style={{ width: `calc(var(--names) + ${days * wide}px)`, height: top + high }}>
        <div className="sticky top-0 z-3 flex border-b border-line bg-panel" style={{ height: top }}>
          <div className="sticky start-0 z-1 w-(--names) shrink-0 border-e border-line bg-panel" />
          <div aria-hidden className="relative flex-1 overflow-x-clip">
            {months.map((d, i) => (
              <div key={d} className="absolute top-0 flex h-7 items-end" style={at(d, { width: (daysBetween(d, months[i + 1] ?? addDays(from, days))) * wide })}>
                <span className="sticky start-[calc(var(--names)+0.5rem)] truncate px-2 text-[0.8125rem] font-[560]">{monthName(d)}</span>
              </div>
            ))}
            {marks.map((d) => (
              <span key={d} className="absolute bottom-1 grid h-6 place-items-center text-xs text-ink-2" style={at(d, { width: zoom === 'days' ? wide : wide * 7 })}>
                <span className={cx(d === today && 'grid h-6 min-w-6 place-items-center rounded-full bg-act font-[600] text-on-act')}>{Number(d.slice(8))}</span>
              </span>
            ))}
          </div>
        </div>
        <div aria-hidden className="absolute end-0 start-(--names)" style={{ top, height: high }}>
          {marks.map((d) => (!weekday(d) ? <i key={d} className="absolute inset-y-0 w-px bg-line" style={at(d)} /> : zoom === 'days' && weekday(d) === 5 ? <i key={d} className="absolute inset-y-0 bg-side" style={at(d, { width: wide * 2 })} /> : null))}
          <svg width={days * wide} height={high} fill="none" className="absolute inset-0 rtl:-scale-x-100">
            {lines.map((l) => (
              <g key={l.id} stroke={l.bad ? 'var(--bad)' : 'var(--ink-3)'} strokeWidth="1.25" strokeLinejoin="round">
                <path d={l.path} />
                <path d={`M${l.x2 - 4} ${l.y2 - 3.5}L${l.x2 - 0.5} ${l.y2}L${l.x2 - 4} ${l.y2 + 3.5}`} />
              </g>
            ))}
          </svg>
          <i className="absolute inset-y-0 w-0.5 bg-ink" style={{ insetInlineStart: x(today) + wide / 2 - 1 }} />
        </div>
        <ul>
          {now.map((t) => {
            const bad = clashes(t, now)
            const task = tasks.find((o) => o.id === t.id) as T
            const long = (daysBetween(t.from, t.to) + 1) * wide
            return (
              <li key={t.id} className="relative flex border-b border-line last:border-0" style={{ height: row }}>
                <div className="sticky start-0 z-2 grid w-(--names) shrink-0 content-center border-e border-line bg-panel px-3">
                  <span className="truncate font-[560]" title={t.name}>{t.name}</span>
                  {note && <span className="truncate text-[0.8125rem] text-ink-2">{note(task)}</span>}
                </div>
                <div className="relative flex-1">
                  <button
                    type="button"
                    data-bar={t.id}
                    aria-label={tr('{name}, {from} to {to}{x}', { name: t.name, from: shortDate(t.from), to: shortDate(t.to), x: bad.length ? tr(', starts before {bad} is finished', { bad: bad.map((b) => b.name).join(' and ') }) : '' })}
                    onClick={() => onOpen(task)}
                    onPointerDown={(e) => grab(e, task)}
                    onKeyDown={(e) => nudge(e, task)}
                    className={cx('absolute scroll-ms-[calc(var(--names)+1rem)] rounded-md ring-1 ring-panel hover:brightness-95', onChange && 'pointer-fine:cursor-grab', drag?.id === t.id && 'cursor-grabbing! shadow-pop')}
                    style={at(t.from, { width: long - 2, height: bar, top: (row - bar) / 2, background: t.colour ?? 'var(--chart-1)' })}
                  >
                    {onChange && <span aria-hidden data-end="yes" className="absolute inset-y-0 end-0 w-2.5 cursor-ew-resize pointer-coarse:hidden" />}
                  </button>
                  {drag?.id === t.id && <span aria-hidden className="absolute z-1 rounded-md bg-pop px-2 py-1 text-[0.8125rem] whitespace-nowrap shadow-pop" style={{ insetInlineStart: x(t.from) + long + 6, top: 12 }}>{tr('{from} to {to}', { from: shortDate(t.from).slice(0, -5), to: shortDate(t.to).slice(0, -5) })}</span>}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
