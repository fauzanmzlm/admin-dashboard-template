import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { type MouseEvent, type ReactNode, useEffect, useRef } from 'react'
import { cx } from '@/lib/cx'
import { addDays, dayName, longDate, monthName, weekday } from '@/lib/dates'
import { clock } from '@/lib/format'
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
}
type Props = {
  label: string
  plans: Plan[]
  /** Any day of the week to show. */
  day: string
  onDay: (day: string) => void
  today: string
  /** The time now, for the line across today. */
  now?: number
  hours?: [from: number, to: number]
  onOpen?: (plan: Plan) => void
  /** Someone pressed an empty spot. */
  onAdd?: (day: string, from: number) => void
  actions?: ReactNode
}
const tall = 52

/** Plans that overlap share the width. */
function lanes(plans: Plan[]) {
  const sorted = [...plans].sort((a, b) => a.from - b.from || b.to - a.to)
  const out: { plan: Plan; lane: number; of: number }[] = []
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

/** A week in columns. It scrolls sideways on a phone. */
export function Week({ label, plans, day, onDay, today, now, hours = [7, 20], onOpen, onAdd, actions }: Props) {
  const monday = addDays(day, -weekday(day))
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const [first, last] = hours
  const rows = Array.from({ length: last - first }, (_, i) => first + i)
  const box = useRef<HTMLDivElement>(null)

  // On a phone, starts at the chosen day.
  useEffect(() => {
    const el = box.current
    const column = el?.querySelector<HTMLElement>(`[data-day="${day}"]`)
    if (el && column && el.scrollWidth > el.clientWidth) el.scrollLeft = getComputedStyle(el).direction === 'rtl' ? column.offsetLeft + column.offsetWidth - el.clientWidth + 48 : column.offsetLeft - 48
  }, [day])

  const add = (e: MouseEvent, on: string) => {
    if (e.target !== e.currentTarget) return
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top
    onAdd?.(on, first + Math.floor((y / tall) * 2) / 2)
  }
  return (
    <div className="w-full min-w-0">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h3 aria-live="polite" className="me-auto text-base font-[560]">{monthName(days[3] ?? day)}</h3>
        <Button look="secondary" onClick={() => onDay(today)}>Today</Button>
        <Button look="quiet" icon aria-label="Week before" onClick={() => onDay(addDays(monday, -7))}><CaretLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>
        <Button look="quiet" icon aria-label="Week after" onClick={() => onDay(addDays(monday, 7))}><CaretRightIcon aria-hidden className="rtl:-scale-x-100" /></Button>
        {actions}
      </div>
      <div ref={box} role="region" aria-label={label} tabIndex={0} className="relative max-h-140 overflow-auto rounded-lg ring-1 ring-line -outline-offset-2">
        <div className="grid min-w-205 grid-cols-[3rem_repeat(7,minmax(0,1fr))]">
          <div className="sticky start-0 top-0 z-4 border-b border-line bg-panel" />
          {days.map((d) => (
            <div key={d} className="sticky top-0 z-3 border-b border-line bg-panel py-2 text-center">
              <span className={cx('text-[0.8125rem]', d === today ? 'font-[560]' : 'text-ink-2')}>{dayName(d).slice(0, 3)}</span>
              <span className={cx('ms-1.5 inline-grid h-6 min-w-6 place-items-center rounded-full text-[0.8125rem] font-[560]', d === today && 'bg-act text-on-act')}>{Number(d.slice(8))}</span>
            </div>
          ))}
          <div className="sticky start-0 z-2 bg-panel">{rows.map((h, i) => <div key={h} style={{ height: tall }} className="pe-2 text-end text-xs text-ink-2"><span className={cx('relative', i ? '-top-2' : 'top-0.5')}>{clock(h)}</span></div>)}</div>
          {days.map((d) => (
            <div key={d} data-day={d} role="group" aria-label={longDate(d)} onClick={(e) => add(e, d)} className={cx('relative border-s border-line', onAdd && 'cursor-copy')} style={{ height: rows.length * tall, backgroundImage: `linear-gradient(var(--line) 1px, transparent 1px)`, backgroundSize: `100% ${tall}px` }}>
              {lanes(plans.filter((p) => p.day === d && p.to > first && p.from < last)).map(({ plan, lane, of }) => (
                <button key={plan.id} type="button" onClick={() => onOpen?.(plan)} style={{ top: (Math.max(plan.from, first) - first) * tall + 1, height: Math.max(22, (Math.min(plan.to, last) - Math.max(plan.from, first)) * tall - 3), insetInlineStart: `calc(${(lane / of) * 100}% + 2px)`, width: `calc(${100 / of}% - 4px)`, background: `color-mix(in oklab, ${plan.colour ?? 'var(--chart-1)'} 16%, var(--panel))`, borderColor: plan.colour ?? 'var(--chart-1)' }} className="absolute flex cursor-pointer flex-col items-start overflow-hidden rounded-md border-s-3 px-1.5 py-0.5 text-start text-xs hover:z-1 hover:shadow-pop">
                  <span className="max-w-full font-[560]">{plan.title}</span>
                  {plan.to - plan.from >= 0.75 && <span className="text-ink-2">{clock(plan.from)}<span className="sr-only"> to {clock(plan.to)}</span></span>}
                </button>
              ))}
              {d === today && now !== undefined && now > first && now < last && <i aria-hidden className="pointer-events-none absolute inset-x-0 z-1 h-0.5 bg-bad before:absolute before:-start-1 before:-top-[3px] before:size-2 before:rounded-full before:bg-bad" style={{ top: (now - first) * tall }} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
