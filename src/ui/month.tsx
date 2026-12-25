import { type PointerEvent as Press, useEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { addDays, addMonths, dayName, daysBetween, longDate, monthOf, shortDate, weekday } from '@/lib/dates'
import { clock } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { daysFrom, layDays } from '@/lib/spans'
import { swallowClick } from '@/lib/swallow-click'
import { type Plan, tint } from './week'

type Props<T extends Plan> = {
  label: string
  plans: T[]
  /** Any day of the month to show. It is marked on a phone. */
  day: string
  today: string
  /** Someone pressed a day's number, "2 more", or a day on a phone. */
  onDay: (day: string) => void
  onOpen?: (plan: T) => void
  onAdd?: (day: string) => void
  /** Lets people drag a plan to another day. */
  onMove?: (plan: T, day: string) => void
}
const LINE = 24

/** The days the month view shows, from a Monday to a Sunday. */
export function monthDays(day: string) {
  const first = monthOf(day)
  const start = addDays(first, -weekday(first))
  const end = addDays(addMonths(first, 1), -1)
  return daysFrom(start, Math.ceil((daysBetween(start, end) + 1) / 7) * 7)
}

/** A month of plans. On a phone each day shows dots, so put a list of the chosen day under it. */
export function Month<T extends Plan>({ label, plans, day, today, onDay, onOpen, onAdd, onMove }: Props<T>) {
  const days = monthDays(day)
  const weeks = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7))
  const box = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(3)
  const [drag, setDrag] = useState<{ id: string; over?: string }>()
  const stop = useRef<AbortController>(undefined)
  useEffect(() => () => stop.current?.abort(), [])

  // Shows as many plans a day as fit.
  useEffect(() => {
    const el = box.current
    if (!el) return
    const watch = new ResizeObserver(() => setRoom(Math.max(1, Math.floor((el.clientHeight / weeks.length - 38) / LINE))))
    watch.observe(el)
    return () => watch.disconnect()
  }, [weeks.length])

  const grab = (e: Press, plan: T) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !onMove) return
    const at = (x: number, y: number) => document.elementsFromPoint(x, y).map((n) => (n as HTMLElement).dataset?.day).find((d) => d)
    const from = { x: e.clientX, y: e.clientY }
    const held = at(from.x, from.y) ?? plan.day
    let over: string | undefined
    let going = false
    stop.current?.abort()
    const end = new AbortController()
    stop.current = end
    const finish = () => {
      end.abort()
      setDrag(undefined)
      if (going) swallowClick()
    }
    const options = { signal: end.signal }
    window.addEventListener('pointermove', (m) => {
      if (!going && Math.hypot(m.clientX - from.x, m.clientY - from.y) < 5) return
      going = true
      over = at(m.clientX, m.clientY)
      setDrag({ id: plan.id, over })
    }, options)
    window.addEventListener('pointerup', () => {
      finish()
      // A long plan keeps the day it was held by under the pointer.
      if (over && over !== held) onMove(plan, addDays(plan.day, daysBetween(held, over)))
    }, options)
    window.addEventListener('pointercancel', finish, options)
    window.addEventListener('keydown', (k) => k.key === 'Escape' && finish(), options)
  }

  return (
    <div role="group" aria-label={label} className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg soft:bg-panel ring-1 ring-line ring-inset max-sm:flex-none">
      <div aria-hidden className="grid grid-cols-7 border-b border-line">{days.slice(0, 7).map((d) => <span key={d} className="py-2 text-center text-[0.8125rem] text-ink-2">{dayName(d).slice(0, 3)}</span>)}</div>
      <div ref={box} className="grid min-h-0 flex-1 auto-rows-fr sm:min-h-125">
        {weeks.map((week) => {
          const laid = layDays(plans, week)
          const on = (i: number) => laid.filter((l) => l.start <= i && l.start + l.span > i)
          // A day with too many gives its last line to "2 more".
          const full = week.map((_, i) => on(i).some((l) => l.lane >= room))
          const shown = laid.filter((l) => l.lane < room - (full.slice(l.start, l.start + l.span).some(Boolean) ? 1 : 0))
          return (
            <div key={week[0]} className="grid grid-cols-7 content-start border-line not-first:border-t max-sm:min-h-13" style={{ gridTemplateRows: `2rem repeat(${room}, ${LINE}px) 1fr` }}>
              {week.map((d, i) => {
                const outside = monthOf(d) !== monthOf(day)
                const rest = on(i).filter((l) => !shown.includes(l)).length
                return (
                  <div key={d} className="contents">
                    <div data-day={d} onClick={() => onAdd?.(d)} style={{ gridColumn: i + 1, gridRow: '1 / -1' }} className={cx('border-line max-sm:hidden', i > 0 && 'border-s', onAdd && 'cursor-copy', drag?.over === d ? 'bg-fill-strong' : outside && 'bg-side')} />
                    <button type="button" onClick={() => onDay(d)} aria-label={`${longDate(d)}, ${on(i).length ? tr('{n} planned', { n: on(i).length }) : tr('nothing planned')}`} aria-current={d === today ? 'date' : undefined} style={{ gridColumn: i + 1, gridRow: 1 }} className={cx('m-1 grid h-6 min-w-6 place-items-center justify-self-start rounded-full px-1 text-[0.8125rem] max-sm:row-span-2! max-sm:m-0.5 max-sm:h-12 max-sm:w-[calc(100%-4px)] max-sm:content-center max-sm:rounded-lg max-sm:text-sm', d === today ? 'font-[620] sm:bg-act sm:text-on-act' : outside ? 'text-ink-3 hover:bg-fill' : 'font-[560] hover:bg-fill', d === day && 'max-sm:bg-fill-strong')}>
                      {Number(d.slice(8))}
                      <span aria-hidden className="flex h-1.5 gap-0.5 sm:hidden">{on(i).slice(0, 3).map((l) => <i key={l.item.id} className="size-1.5 rounded-full" style={{ background: l.item.colour ?? 'var(--chart-1)' }} />)}</span>
                    </button>
                    {rest > 0 && <button type="button" onClick={() => onDay(d)} style={{ gridColumn: i + 1, gridRow: room + 1 }} className="mx-1 truncate rounded px-1.5 text-start text-xs text-ink-2 hover:bg-fill max-sm:hidden" aria-label={tr('{rest} more on {d}', { rest, d: longDate(d) })}>{tr('{rest} more', { rest })}</button>}
                  </div>
                )
              })}
              {shown.map(({ item, lane, start, span, before, after }) => (
                <button
                  key={item.id}
                  type="button"
                  onPointerDown={(e) => grab(e, item)}
                  onClick={() => onOpen?.(item)}
                  aria-label={`${item.title}, ${item.last && item.last !== item.day ? tr('{day} to {last}', { day: shortDate(item.day), last: shortDate(item.last) }) : `${longDate(item.day)}, ${item.allDay ? tr('all day') : tr('{from} to {to}', { from: clock(item.from), to: clock(item.to) })}`}`}
                  style={{ gridColumn: `${start + 1} / span ${span}`, gridRow: lane + 2, ...(item.allDay && { background: tint(item.colour), borderColor: item.colour ?? 'var(--chart-1)' }) }}
                  className={cx('mb-0.5 flex min-w-0 items-center gap-1.5 px-1.5 text-start text-xs select-none max-sm:hidden', item.allDay ? cx('font-[560]', before ? 'rounded-s-none' : 'ms-1 rounded-s-md border-s-3', after ? 'rounded-e-none' : 'me-1 rounded-e-md') : 'mx-1 rounded-md hover:bg-fill', drag?.id === item.id && 'opacity-45')}
                >
                  {!item.allDay && <><i aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: item.colour ?? 'var(--chart-1)' }} /><span className="shrink-0 text-ink-2 max-[100rem]:hidden">{clock(item.from)}</span></>}
                  <span className="truncate">{item.title}</span>
                </button>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
