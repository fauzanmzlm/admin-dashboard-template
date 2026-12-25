import { CaretDownIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { cx } from '@/lib/cx'
import { addDays, addMonths, dayName, longDate, monthName, monthOf, startOf, todayIso, weekday, weekNumber, weeks } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { PeriodGrid } from './period-grid'

export type Range = { from?: string; to?: string }

const wide = '(min-width: 48rem)'
const watch = (tell: () => void) => {
  const query = matchMedia(wide)
  query.addEventListener('change', tell)
  return () => query.removeEventListener('change', tell)
}

type Props = {
  label: string
  /** For one date, set `from` and `to` to the same day. */
  value: Range
  /** Runs with the day someone pressed. */
  onPick: (day: string) => void
  today?: string
  min?: string
  max?: string
  /** Days that can't be chosen, such as holidays. */
  closed?: (day: string) => boolean
  /** Two months sit side by side on wide screens. */
  months?: 1 | 2
  /** Picks a whole week, and gives its Monday. */
  weekly?: boolean
  /** Adds the number of each week. */
  weekNumbers?: boolean
  /** Asks for the year and month first, for dates long ago such as a birthday. */
  startWith?: 'years'
  /** Moves the keyboard to the calendar when it appears. */
  autoFocus?: boolean
}

/** Press the month's name to jump to another month or year. Arrow keys move by day and week, Page Up and Page Down by month, Home and End along the week. */
export function Calendar({ label, value, onPick, today = todayIso(), min, max, closed, months: most = 1, weekly, weekNumbers = weekly, startWith, autoFocus }: Props) {
  const months = useSyncExternalStore(watch, () => matchMedia(wide).matches) ? most : 1
  const [day, setDay] = useState(value.from ?? (min && min > today ? min : today))
  const [first, setFirst] = useState(() => {
    // Two months end on the last useful one, so the second isn't all greyed out.
    const latest = max && addMonths(monthOf(max), 1 - months)
    return latest && latest < monthOf(day) ? latest : monthOf(day)
  })
  const [over, setOver] = useState<string>()
  /** Which of the months is being changed. */
  const [jump, setJump] = useState<number | undefined>(startWith && !value.from ? 0 : undefined)
  const box = useRef<HTMLDivElement>(null)
  const moved = useRef(autoFocus)
  const id = useId()
  const last = addMonths(first, months)

  useEffect(() => {
    if (moved.current) box.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus()
    moved.current = false
  }, [day, first, jump])

  const off = (d: string) => !!((min && d < min) || (max && d > max) || closed?.(d))
  // While a range is half chosen, shade up to the pointer or the keyboard.
  const end = value.to ?? (value.from ? (over ?? day) : undefined)
  const [start = '', stop = ''] = [value.from, end].filter((d) => d !== undefined).sort()

  const go = (to: string) => {
    moved.current = true
    setDay(to)
    setOver(undefined)
    if (to < first) setFirst(monthOf(to))
    else if (to >= last) setFirst(addMonths(monthOf(to), 1 - months))
  }
  const land = (month: string) => {
    let to = `${month.slice(0, 8)}${day.slice(8)}`
    if (monthOf(addDays(month, Number(day.slice(8)) - 1)) !== month) to = addDays(addMonths(month, 1), -1)
    if (min && to < min) to = min
    if (max && to > max) to = max
    moved.current = true
    setDay(to)
    setFirst(addMonths(month, -(jump ?? 0)))
    setJump(undefined)
  }
  const turn = (n: number) => {
    const next = addMonths(first, n)
    setFirst(next)
    if (day < next || day >= addMonths(next, months)) setDay(next)
  }
  const press = (e: React.KeyboardEvent, d: string) => {
    const side = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1
    const to = {
      ArrowRight: () => addDays(d, side), ArrowLeft: () => addDays(d, -side), ArrowDown: () => addDays(d, 7), ArrowUp: () => addDays(d, -7),
      Home: () => addDays(d, -weekday(d)), End: () => addDays(d, 6 - weekday(d)),
      PageDown: () => addMonths(d, e.shiftKey ? 12 : 1), PageUp: () => addMonths(d, e.shiftKey ? -12 : -1),
    }[e.key]
    if (!to) return
    e.preventDefault()
    go(to())
  }

  if (jump !== undefined)
    return (
      <div
        role="group"
        aria-label={label}
        className={months === 2 ? 'w-132' : 'w-63 max-sm:w-70'}
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return
          e.stopPropagation()
          moved.current = true
          setJump(undefined)
        }}
      >
        <PeriodGrid unit="month" label={tr('Choose a month')} value={startWith && !value.from ? {} : { from: addMonths(first, jump) }} onPick={land} today={today} min={min} max={max} startWith={startWith} autoFocus={autoFocus || !startWith} />
      </div>
    )

  return (
    <div ref={box} role="group" aria-label={label} className="relative w-fit" onPointerLeave={() => setOver(undefined)}>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between *:pointer-events-auto">
        <Button look="quiet" size="small" icon aria-label={tr('Previous month')} disabled={!!min && first <= monthOf(min)} onClick={() => turn(-1)}><CaretLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>
        <Button look="quiet" size="small" icon aria-label={tr('Next month')} disabled={!!max && last > max} onClick={() => turn(1)}><CaretRightIcon aria-hidden className="rtl:-scale-x-100" /></Button>
      </div>
      <div className="flex gap-6">
        {Array.from({ length: months }, (_, i) => addMonths(first, i)).map((month, i) => (
          <div key={month}>
            <div aria-live="polite" className="grid h-8 place-items-center">
              <button type="button" aria-label={tr('{month}, change month', { month: monthName(month) })} onClick={() => setJump(i)} className="flex h-8 items-center gap-1 rounded-lg px-2 font-[560] hover:bg-fill">
                <span id={`${id}${i}`}>{monthName(month)}</span>
                <CaretDownIcon aria-hidden className="size-3 text-ink-3" />
              </button>
            </div>
            <table role="grid" aria-labelledby={`${id}${i}`} className="mt-2">
              <thead>
                <tr>
                  {weekNumbers && <th scope="col" className="w-9 text-[0.8125rem] font-[450] text-ink-3"><span aria-hidden>{tr('No.')}</span><span className="sr-only">{tr('Week number')}</span></th>}
                  {Array.from({ length: 7 }, (_, n) => dayName(addDays('2026-12-21', n))).map((name) => (
                    <th key={name} scope="col" className="h-8 text-[0.8125rem] font-[450] text-ink-3"><span aria-hidden>{name.slice(0, 2)}</span><span className="sr-only">{name}</span></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks(month).map((days, w) => {
                  // A week is picked whole, so show its days in the next month too.
                  const week = weekly ? days.map((_, n) => addDays(startOf(days.find((d) => d) ?? month, 'week'), n)) : days
                  return (
                  <tr key={w} className={cx(weekly && '[&:hover>td:not(:empty)]:bg-fill')}>
                    {weekNumbers && <th scope="row" className="w-9 text-[0.8125rem] font-[450] text-ink-3">{weekNumber(week.find((d) => d) ?? month)}</th>}
                    {week.map((d, n) => {
                      if (!d) return <td key={n} />
                      const edge = d === value.from || d === value.to
                      const inside = stop > start && d >= start && d <= stop
                      return (
                        <td key={d} role="gridcell" aria-selected={edge || (inside && !!value.to)} className={cx('p-0 py-px', inside && 'bg-fill-strong', inside && (d === start || n === 0) && 'rounded-s-lg', inside && (d === stop || n === 6) && 'rounded-e-lg')}>
                          <button
                            type="button"
                            data-day={d}
                            tabIndex={d === day ? 0 : -1}
                            aria-label={longDate(d)}
                            aria-current={d === today ? 'date' : undefined}
                            aria-disabled={off(d) || undefined}
                            onKeyDown={(e) => press(e, d)}
                            onPointerEnter={() => setOver(d)}
                            onClick={() => {
                              setDay(d)
                              if (!off(d)) onPick(weekly ? startOf(d, 'week') : d)
                            }}
                            className={cx('relative grid size-9 place-items-center rounded-lg max-sm:size-10', edge ? 'bg-act font-[600] text-on-act' : off(d) ? cx('cursor-default text-ink-3 opacity-60', closed?.(d) && 'line-through') : 'hover:ring-1 hover:ring-edge hover:ring-inset', d === today && 'font-[700]', weekly && !edge && monthOf(d) !== month && 'text-ink-3')}
                          >
                            {Number(d.slice(8))}
                            {d === today && <i aria-hidden className="absolute bottom-1 size-1 rounded-full bg-current" />}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  )
}
