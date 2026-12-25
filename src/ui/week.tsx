import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type MouseEvent, type PointerEvent as Press, type ReactNode, useEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { addDays, dayName, longDate, monthName, shortDate, weekday } from '@/lib/dates'
import { clock } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { daysFrom, layDays } from '@/lib/spans'
import { swallowClick } from '@/lib/swallow-click'
import { Button } from './button'

export type Plan = {
  id: string
  title: string
  /** A day such as 2026-12-28, with hours such as 9.5 for 09:30. */
  day: string
  from: number
  to: number
  colour?: string
  aside?: string
  /** Sits above the hours. `last` is its last day, when it takes more than one. */
  allDay?: boolean
  last?: string
}
export type Spot = { day: string; from: number; to: number }
type Props<T extends Plan> = {
  label: string
  plans: T[]
  /** Any day of the week to show. */
  day: string
  onDay: (day: string) => void
  today: string
  /** The time now, for the line across today. */
  now?: number
  hours?: [from: number, to: number]
  /** The hour at the top when it opens, for days longer than the box. */
  start?: number
  /** Only the chosen day. */
  single?: boolean
  onOpen?: (plan: T) => void
  /** Someone pressed an empty spot, or drew over it. */
  onAdd?: (day: string, from: number, to?: number) => void
  /** Lets people drag a plan, or its lower edge. With the keyboard, Alt and the arrow keys move it. */
  onMove?: (plan: T, to: Spot) => void
  actions?: ReactNode
  /** Leaves out the title and buttons, for a page that has its own. */
  bare?: boolean
  className?: string
}
const tall = 52
const NEW = '\u0000new'
/** Quarter hours. */
const snap = (hour: number) => Math.round(hour * 4) / 4
export const tint = (colour = 'var(--chart-1)') => `color-mix(in oklab, ${colour} 16%, var(--panel))`

/** Plans that overlap share the width. */
function lanes<T extends Plan>(plans: T[]) {
  const sorted = [...plans].sort((a, b) => a.from - b.from || b.to - a.to)
  const out: { plan: T; lane: number; of: number }[] = []
  let group: typeof out = []
  let end = -1
  const close = () => {
    const of = Math.max(0, ...group.map((g) => g.lane)) + 1
    for (const g of group) g.of = of
    out.push(...group)
    group = []
  }
  for (const plan of sorted) {
    if (plan.from >= end) close()
    const busy = new Set(group.filter((g) => g.plan.to > plan.from).map((g) => g.lane))
    let lane = 0
    while (busy.has(lane)) lane++
    group.push({ plan, lane, of: 1 })
    end = Math.max(end, plan.to)
  }
  close()
  return out
}

/** A week in columns, or one day. A week scrolls sideways on a phone. */
export function Week<T extends Plan>({ label, plans, day, onDay, today, now, hours = [7, 20], start, single, onOpen, onAdd, onMove, actions, bare, className = 'max-h-140' }: Props<T>) {
  const [{ dir }] = useSettings()
  const monday = single ? day : addDays(day, -weekday(day))
  const days = daysFrom(monday, single ? 1 : 7)
  const [first, last] = hours
  const rows = Array.from({ length: last - first }, (_, i) => first + i)
  const box = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<Spot & { id: string }>()
  const stop = useRef<AbortController>(undefined)
  useEffect(() => () => stop.current?.abort(), [])

  // On a phone, starts at the chosen day.
  useEffect(() => {
    const el = box.current
    const column = el?.querySelector<HTMLElement>(`[data-day="${day}"]`)
    if (el && column && el.scrollWidth > el.clientWidth) el.scrollLeft = getComputedStyle(el).direction === 'rtl' ? column.offsetLeft + column.offsetWidth - el.clientWidth + 48 : column.offsetLeft - 48
  }, [day])
  useEffect(() => {
    if (box.current && start !== undefined) box.current.scrollTop = (start - first) * tall - 14
  }, [start, first, single])

  const add = (e: MouseEvent, on: string) => {
    if (e.target !== e.currentTarget) return
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top
    onAdd?.(on, first + Math.floor((y / tall) * 2) / 2)
  }
  const hourAt = (el: Element, y: number) => first + (y - el.getBoundingClientRect().top) / tall

  /** Moves a plan, stretches it, or draws a new one. Fingers scroll instead. */
  const grab = (e: Press<HTMLElement>, on: string, plan?: T, edge?: boolean) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || (plan ? !onMove : !onAdd || e.target !== e.currentTarget)) return
    e.stopPropagation()
    const column = e.currentTarget.closest<HTMLElement>('[data-day]')
    if (!column) return
    const from = { x: e.clientX, y: e.clientY }
    const grip = hourAt(column, e.clientY)
    const long = plan ? plan.to - plan.from : 0
    let to: Spot | undefined
    stop.current?.abort()
    const end = new AbortController()
    stop.current = end
    const finish = () => {
      end.abort()
      setDrag(undefined)
      if (to) swallowClick()
    }
    const options = { signal: end.signal }
    window.addEventListener('pointermove', (m) => {
      if (!to && Math.hypot(m.clientX - from.x, m.clientY - from.y) < 5) return
      const area = box.current?.getBoundingClientRect()
      if (box.current && area) box.current.scrollTop += m.clientY > area.bottom - 30 ? 10 : m.clientY < area.top + 70 ? -10 : 0
      const hour = Math.max(first, Math.min(last, hourAt(column, m.clientY)))
      if (!plan) to = { day: on, from: snap(Math.min(grip, hour)), to: Math.max(snap(Math.min(grip, hour)) + 0.25, snap(Math.max(grip, hour))) }
      else if (edge) to = { day: on, from: plan.from, to: Math.max(plan.from + 0.25, snap(hour)) }
      else {
        const under = document.elementsFromPoint(m.clientX, m.clientY).map((n) => n.closest<HTMLElement>('[data-day]')?.dataset.day).find((d) => d && days.includes(d))
        const begin = Math.max(first, Math.min(last - long, snap(plan.from + hour - grip)))
        to = { day: under ?? to?.day ?? on, from: begin, to: begin + long }
      }
      setDrag({ ...to, id: plan?.id ?? NEW })
    }, options)
    window.addEventListener('pointerup', () => {
      finish()
      if (!to) return
      if (!plan) onAdd?.(to.day, to.from, to.to)
      else if (to.day !== plan.day || to.from !== plan.from || to.to !== plan.to) onMove?.(plan, to)
    }, options)
    window.addEventListener('pointercancel', finish, options)
    window.addEventListener('keydown', (k) => {
      if (k.key !== 'Escape') return
      to ??= { day: on, from: 0, to: 0 }
      finish()
    }, options)
  }
  const nudge = (e: KeyboardEvent, plan: T) => {
    if (!onMove || !e.altKey || !e.key.startsWith('Arrow')) return
    e.preventDefault()
    const side = (e.key === 'ArrowRight') === (dir === 'ltr') ? 1 : -1
    const by = e.key === 'ArrowUp' ? -0.25 : e.key === 'ArrowDown' ? 0.25 : 0
    if (plan.from + by < 0 || plan.to + by > 24) return
    onMove(plan, { day: by ? plan.day : addDays(plan.day, side), from: plan.from + by, to: plan.to + by })
  }

  const whole = layDays(plans.filter((p) => p.allDay), days)
  const deep = Math.max(0, ...whole.map((w) => w.lane + 1))
  const timed = plans.filter((p) => !p.allDay).map((p) => (drag?.id === p.id ? { ...p, ...drag } : p))
  const columns = { gridTemplateColumns: `3rem repeat(${days.length}, minmax(0, 1fr))` }
  return (
    <div className={cx('w-full min-w-0', bare && 'flex min-h-0 flex-1 flex-col')}>
      {!bare && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h3 aria-live="polite" className="me-auto text-base font-[560]">{monthName(days[3] ?? day)}</h3>
          <Button look="secondary" onClick={() => onDay(today)}>{tr('Today')}</Button>
          <Button look="quiet" icon aria-label={tr('Week before')} onClick={() => onDay(addDays(monday, -7))}><CaretLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>
          <Button look="quiet" icon aria-label={tr('Week after')} onClick={() => onDay(addDays(monday, 7))}><CaretRightIcon aria-hidden className="rtl:-scale-x-100" /></Button>
          {actions}
        </div>
      )}
      <div ref={box} role="region" aria-label={label} tabIndex={0} className={cx('relative overflow-auto rounded-lg soft:bg-panel ring-1 ring-line -outline-offset-2 ring-inset', className)}>
        <div className={single ? undefined : 'min-w-[46rem]'}>
          <div className="sticky top-0 z-4 grid border-b border-line bg-panel pb-1" style={columns}>
            <div className="sticky start-0 z-1 row-start-1 bg-panel" />
            {days.map((d, i) => (
              <div key={d} className="row-start-1 py-2 text-center" style={{ gridColumn: i + 2 }}>
                <span className={cx('text-[0.8125rem]', d === today ? 'font-[560]' : 'text-ink-2')}>{single ? dayName(d) : dayName(d).slice(0, 3)}</span>
                <span className={cx('ms-1.5 inline-grid h-6 min-w-6 place-items-center rounded-full text-[0.8125rem] font-[560]', d === today && 'bg-act text-on-act')}>{Number(d.slice(8))}</span>
              </div>
            ))}
            {deep > 0 && <div className="sticky start-0 z-1 self-start bg-panel pe-2 pt-1 text-end text-xs text-ink-2" style={{ gridRow: `2 / span ${deep}` }}>{tr('All day')}</div>}
            {whole.map(({ item, lane, start: at, span, before, after }) => (
              <button key={item.id} type="button" onClick={() => onOpen?.(item)} aria-label={`${item.title}, ${item.last && item.last !== item.day ? tr('{day} to {last}', { day: shortDate(item.day), last: shortDate(item.last) }) : tr('{day}, all day', { day: longDate(item.day) })}`} style={{ gridRow: lane + 2, gridColumn: `${at + 2} / span ${span}`, background: tint(item.colour), borderColor: item.colour ?? 'var(--chart-1)' }} className={cx('mx-0.5 mb-0.5 h-6 truncate px-1.5 text-start text-xs font-[560]', before ? 'rounded-s-none' : 'rounded-s-md border-s-3', !after && 'rounded-e-md')}>{item.title}</button>
            ))}
          </div>
          <div className="grid" style={columns}>
            <div className="sticky start-0 z-2 bg-panel">{rows.map((h, i) => <div key={h} style={{ height: tall }} className="pe-2 text-end text-xs text-ink-2"><span className={cx('relative', i ? '-top-2' : 'top-0.5')}>{clock(h)}</span></div>)}</div>
            {days.map((d) => (
              <div key={d} data-day={d} data-hours={`${first} ${last}`} role="group" aria-label={longDate(d)} onPointerDown={(e) => grab(e, d)} onClick={(e) => add(e, d)} className={cx('relative border-s border-line', onAdd && 'cursor-copy')} style={{ height: rows.length * tall, backgroundImage: `linear-gradient(var(--line) 1px, transparent 1px)`, backgroundSize: `100% ${tall}px` }}>
                {lanes(timed.filter((p) => p.day === d && p.to > first && p.from < last)).map(({ plan, lane, of }) => (
                  <button key={plan.id} type="button" onPointerDown={(e) => grab(e, d, plans.find((p) => p.id === plan.id))} onKeyDown={(e) => nudge(e, plan)} onClick={() => onOpen?.(plan)} style={{ top: (Math.max(plan.from, first) - first) * tall + 1, height: Math.max(22, (Math.min(plan.to, last) - Math.max(plan.from, first)) * tall - 3), insetInlineStart: `calc(${(lane / of) * 100}% + 2px)`, width: `calc(${100 / of}% - 4px)`, background: tint(plan.colour), borderColor: plan.colour ?? 'var(--chart-1)' }} className={cx('absolute flex cursor-pointer flex-col items-start overflow-hidden rounded-md border-s-3 px-1.5 py-0.5 text-start text-xs select-none hover:z-1 hover:shadow-pop', drag?.id === plan.id && 'z-2 shadow-pop')}>
                    <span className={cx('max-w-full font-[560]', plan.to - plan.from < 0.75 && 'truncate')}>{plan.title}</span>
                    {(plan.to - plan.from >= 0.75 || drag?.id === plan.id) && <span className="text-ink-2">{clock(plan.from)}<span className={drag?.id === plan.id ? undefined : 'sr-only'}> {tr('to {to}', { to: clock(plan.to) })}</span></span>}
                    {onMove && <i aria-hidden onPointerDown={(e) => grab(e, d, plans.find((p) => p.id === plan.id), true)} className="absolute inset-x-0 bottom-0 h-1.5 cursor-ns-resize" />}
                  </button>
                ))}
                {drag?.id === NEW && drag.day === d && <div className="pointer-events-none absolute inset-x-0.5 z-2 rounded-md bg-act px-2 py-0.5 text-xs text-on-act" style={{ top: (drag.from - first) * tall + 1, height: (drag.to - drag.from) * tall - 2 }}>{tr('{from} to {to}', { from: clock(drag.from), to: clock(drag.to) })}</div>}
                {d === today && now !== undefined && now > first && now < last && <i aria-hidden className="pointer-events-none absolute inset-x-0 z-1 h-0.5 bg-bad before:absolute before:-start-1 before:-top-[3px] before:size-2 before:rounded-full before:bg-bad" style={{ top: (now - first) * tall }} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
