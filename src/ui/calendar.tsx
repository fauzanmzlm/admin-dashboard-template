import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { cx } from '@/lib/cx'
import { addDays, addMonths, dayName, longDate, monthName, monthOf, todayIso, weekday, weeks } from '@/lib/dates'
import { Button } from './button'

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
  /** Moves the keyboard to the calendar when it appears. */
  autoFocus?: boolean
}

/** Arrow keys move by day and week, Page Up and Page Down by month, Home and End along the week. */
export function Calendar({ label, value, onPick, today = todayIso(), min, max, closed, months: most = 1, autoFocus }: Props) {
  const months = useSyncExternalStore(watch, () => matchMedia(wide).matches) ? most : 1
  const [day, setDay] = useState(value.from ?? (min && min > today ? min : today))
  const [first, setFirst] = useState(() => {
    // Two months end on the last useful one, so the second isn't all greyed out.
    const latest = max && addMonths(monthOf(max), 1 - months)
    return latest && latest < monthOf(day) ? latest : monthOf(day)
  })
  const [over, setOver] = useState<string>()
  const box = useRef<HTMLDivElement>(null)
  const moved = useRef(autoFocus)
  const id = useId()
  const last = addMonths(first, months)

  useEffect(() => {
    if (moved.current) box.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus()
    moved.current = false
  }, [day, first])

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

  return (
    <div ref={box} role="group" aria-label={label} className="relative w-fit" onPointerLeave={() => setOver(undefined)}>
      <div className="absolute inset-x-0 top-0 flex justify-between">
        <Button look="quiet" size="small" icon aria-label="Previous month" disabled={!!min && first <= monthOf(min)} onClick={() => turn(-1)}><CaretLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>
        <Button look="quiet" size="small" icon aria-label="Next month" disabled={!!max && last > max} onClick={() => turn(1)}><CaretRightIcon aria-hidden className="rtl:-scale-x-100" /></Button>
      </div>
      <div className="flex gap-6">
        {Array.from({ length: months }, (_, i) => addMonths(first, i)).map((month, i) => (
          <div key={month}>
            <p id={`${id}${i}`} aria-live="polite" className="grid h-8 place-items-center font-[560]">{monthName(month)}</p>
            <table role="grid" aria-labelledby={`${id}${i}`} className="mt-2">
              <thead>
                <tr>
                  {Array.from({ length: 7 }, (_, n) => dayName(addDays('2026-12-21', n))).map((name) => (
                    <th key={name} scope="col" className="h-8 text-[0.8125rem] font-[450] text-ink-3"><span aria-hidden>{name.slice(0, 2)}</span><span className="sr-only">{name}</span></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {weeks(month).map((week, w) => (
                  <tr key={w}>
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
                              if (!off(d)) onPick(d)
                            }}
                            className={cx('relative grid size-9 place-items-center rounded-lg max-sm:size-10', edge ? 'bg-act font-[600] text-on-act' : off(d) ? cx('cursor-default text-ink-3 opacity-60', closed?.(d) && 'line-through') : 'hover:ring-1 hover:ring-edge hover:ring-inset', d === today && 'font-[700]')}
                          >
                            {Number(d.slice(8))}
                            {d === today && <i aria-hidden className="absolute bottom-1 size-1 rounded-full bg-current" />}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  )
}
