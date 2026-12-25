import { CaretDownIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { addMonths, addPeriods, endOf, monthName, periodName, startOf, todayIso } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { Button } from './button'

type Unit = 'month' | 'quarter' | 'year'

type Props = {
  unit: Unit
  label: string
  /** Any day in the first and last one chosen. Leave `to` out for a single one. */
  value: { from?: string; to?: string }
  /** Runs with the first day of the one someone pressed. */
  onPick: (day: string) => void
  /** After the first press of a range: shades up to the pointer. */
  open?: boolean
  today?: string
  min?: string
  max?: string
  startWith?: 'years'
  autoFocus?: boolean
}

const short = (month: string) => monthName(month).slice(0, 3)

/** Months, quarters or years to press. The year at the top opens a list of years. Arrow keys move around, Page Up and Page Down turn the page. */
export function PeriodGrid({ unit: wanted, label, value, onPick, open, today = todayIso(), min, max, startWith, autoFocus }: Props) {
  const [years, setYears] = useState(startWith === 'years')
  const unit = years ? 'year' : wanted
  const [near, setNear] = useState(() => {
    const day = value.from ?? today
    return max && day > max ? max : min && day < min ? min : day
  })
  const [over, setOver] = useState<string>()
  const box = useRef<HTMLDivElement>(null)
  const moved = useRef(autoFocus)
  const here = startOf(near, unit)

  useEffect(() => {
    if (moved.current) box.current?.querySelector<HTMLElement>(`[data-period="${here}"]`)?.focus()
    moved.current = false
  }, [here, unit])

  const page = unit === 'year' ? 12 : 1
  const top = Number(here.slice(0, 4))
  const first = `${top - (top % page)}-01-01`
  const after = addMonths(first, page * 12)
  const cells = Array.from({ length: unit === 'quarter' ? 4 : 12 }, (_, i) => addPeriods(first, unit, i))
  const across = unit === 'quarter' ? 2 : 3
  const off = (d: string) => !!((min && endOf(d, unit) < min) || (max && d > max))

  const from = value.from && startOf(value.from, unit)
  const to = value.to ? startOf(value.to, unit) : open ? (over ?? here) : from
  const [start = '', stop = ''] = [from, to].filter((d) => d !== undefined).sort()

  const go = (day: string) => {
    moved.current = true
    // Moving through the years keeps the month, for when the months come back.
    setNear(unit === 'year' ? `${day.slice(0, 4)}-${near.slice(5, 7)}-01` : day)
    setOver(undefined)
  }
  const press = (e: React.KeyboardEvent, d: string) => {
    const side = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1
    const next = {
      ArrowRight: () => addPeriods(d, unit, side), ArrowLeft: () => addPeriods(d, unit, -side),
      ArrowDown: () => addPeriods(d, unit, across), ArrowUp: () => addPeriods(d, unit, -across),
      Home: () => first, End: () => cells.at(-1) ?? d,
      PageDown: () => addMonths(d, page * 12), PageUp: () => addMonths(d, -page * 12),
    }[e.key]
    if (!next) return
    e.preventDefault()
    go(next())
  }
  const choose = (d: string) => {
    if (off(d)) return
    if (unit === wanted) {
      setNear(d)
      return onPick(d)
    }
    setYears(false)
    go(d)
  }

  const title = unit === 'year' ? tr('{first} to {cells}', { first: first.slice(0, 4), cells: cells.at(-1)?.slice(0, 4) }) : first.slice(0, 4)
  return (
    <div ref={box} role="group" aria-label={label} onPointerLeave={() => setOver(undefined)}>
      <div className="flex h-8 items-center justify-between">
        <Button look="quiet" size="small" icon aria-label={unit === 'year' ? tr('Earlier years') : tr('Previous year')} disabled={!!min && first <= min} onClick={() => setNear(addMonths(near, -page * 12))}><CaretLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>
        <span aria-live="polite" className="font-[560]">
          {unit === 'year' ? <bdi>{title}</bdi> : (
            <button type="button" aria-label={tr('{title}, change year', { title })} onClick={() => { moved.current = true; setYears(true) }} className="flex h-8 items-center gap-1 rounded-lg px-2 hover:bg-fill">
              {title}
              <CaretDownIcon aria-hidden className="size-3 text-ink-3" />
            </button>
          )}
        </span>
        <Button look="quiet" size="small" icon aria-label={unit === 'year' ? tr('Later years') : tr('Next year')} disabled={!!max && after > max} onClick={() => setNear(addMonths(near, page * 12))}><CaretRightIcon aria-hidden className="rtl:-scale-x-100" /></Button>
      </div>
      <div className={cx('mt-2 grid gap-y-1', across === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
        {cells.map((d, i) => {
          const edge = d === from || d === to
          const inside = stop > start && d >= start && d <= stop
          const now = d === startOf(today, unit)
          return (
            <div key={d} className={cx(inside && 'bg-fill-strong', inside && (d === start || i % across === 0) && 'rounded-s-lg', inside && (d === stop || i % across === across - 1) && 'rounded-e-lg')}>
              <button
                type="button"
                data-period={d}
                tabIndex={d === here ? 0 : -1}
                aria-label={unit === 'quarter' ? undefined : periodName(d, unit)}
                aria-pressed={edge || inside}
                aria-current={now ? 'date' : undefined}
                aria-disabled={off(d) || undefined}
                onKeyDown={(e) => press(e, d)}
                onPointerEnter={() => setOver(d)}
                onClick={() => choose(d)}
                className={cx('relative grid w-full content-center justify-items-center rounded-lg', unit === 'quarter' ? 'h-20' : 'h-14', edge ? 'bg-act font-[600] text-on-act' : off(d) ? 'cursor-default text-ink-3 opacity-60' : 'hover:ring-1 hover:ring-edge hover:ring-inset', now && 'font-[700]')}
              >
                {unit === 'month' ? <span className="text-[0.8125rem]">{monthName(d).slice(0, -5)}</span> : unit === 'year' ? d.slice(0, 4) : (
                  <>
                    <span className="font-[560]">{`Q${i + 1}`}<span className="sr-only"> {d.slice(0, 4)}</span></span>
                    <span className={cx('text-[0.8125rem] font-[450]', !edge && 'text-ink-2')}>{tr('{d} to {d2}', { d: short(d), d2: short(addMonths(d, 2)) })}</span>
                  </>
                )}
                {now && <i aria-hidden className="absolute bottom-2 size-1 rounded-full bg-current" />}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
