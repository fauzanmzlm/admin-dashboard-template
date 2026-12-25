import { Popover } from '@base-ui/react/popover'
import { type KeyboardEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { addDays, addMonths, dayName, longDate, monthName, monthOf, weekday, weeks } from '@/lib/dates'
import { tr } from '@/lib/i18n'

type Dated = { id: string; day: string; last?: string; colour?: string }
type Props<T extends Dated> = {
  label: string
  plans: T[]
  /** Any day of the year to show. Its month is in view when it opens. */
  day: string
  today: string
  /** Someone pressed a month's name. */
  onMonth: (month: string) => void
  /** What the small box shows for a day. `close` shuts it. */
  children: (day: string, plans: T[], close: () => void) => ReactNode
  className?: string
}
const initials = Array.from({ length: 7 }, (_, n) => dayName(addDays('2026-12-21', n)))

/** Twelve months, with a dot for each kind of plan on a day. Arrow keys move by day and week, Page Up and Page Down by month. */
export function Year<T extends Dated>({ label, plans, day, today, onMonth, children, className }: Props<T>) {
  const year = day.slice(0, 4)
  const first = `${year}-01-01`
  const last = `${year}-12-31`
  const [at, setAt] = useState(day)
  const [open, setOpen] = useState<string>()
  const box = useRef<HTMLDivElement>(null)
  const cell = (d: string) => box.current?.querySelector<HTMLElement>(`[data-date="${d}"]`) ?? null
  // Another year starts at its own day.
  const here = at.startsWith(year) ? at : day

  const byDay = useMemo(() => {
    const map = new Map<string, T[]>()
    for (const p of plans)
      for (let d = p.day < first ? first : p.day; d <= (p.last ?? p.day) && d <= last; d = addDays(d, 1)) map.set(d, [...(map.get(d) ?? []), p])
    return map
  }, [plans, first, last])

  // Brings the month into view inside the box, and leaves the page where it is.
  useEffect(() => {
    const month = box.current?.querySelector<HTMLElement>(`[data-month="${monthOf(day)}"]`)
    if (box.current && month) box.current.scrollTop = month.offsetTop + month.offsetHeight > box.current.clientHeight ? month.offsetTop - 8 : 0
  }, [day])

  const press = (e: KeyboardEvent, d: string) => {
    const side = getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1
    const moves: Record<string, () => string> = {
      ArrowRight: () => addDays(d, side), ArrowLeft: () => addDays(d, -side), ArrowDown: () => addDays(d, 7), ArrowUp: () => addDays(d, -7),
      Home: () => addDays(d, -weekday(d)), End: () => addDays(d, 6 - weekday(d)), PageDown: () => addMonths(d, 1), PageUp: () => addMonths(d, -1),
    }
    const to = moves[e.key]?.()
    if (!to) return
    e.preventDefault()
    const stay = to < first ? first : to > last ? last : to
    setAt(stay)
    cell(stay)?.focus()
  }

  return (
    <div ref={box} role="group" aria-label={label} className={cx('@container relative overflow-y-auto', className)}>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-7 gap-y-8 px-1 pt-1 pb-6 @md:grid-cols-2 @2xl:grid-cols-3 @3xl:grid-cols-4">
        {Array.from({ length: 12 }, (_, i) => addMonths(first, i)).map((month) => {
          const name = monthName(month)
          return (
            <section key={month} data-month={month} aria-label={name}>
              <h2 className="text-sm"><button type="button" aria-label={tr('Open {name}', { name })} onClick={() => onMonth(month)} className={cx('-mx-1 rounded-md px-2 py-1 font-[560] hover:bg-fill', month === monthOf(today) && 'underline decoration-2 underline-offset-4')}>{name.split(' ')[0]}</button></h2>
              <table role="grid" aria-label={name} className="mt-1 w-full table-fixed">
                <thead><tr>{initials.map((n) => <th key={n} scope="col" className="h-7 text-xs font-[450] text-ink-3"><span aria-hidden>{n[0]}</span><span className="sr-only">{n}</span></th>)}</tr></thead>
                <tbody>
                  {weeks(month).map((week, w) => (
                    <tr key={w}>
                      {week.map((d, n) => {
                        if (!d) return <td key={n} />
                        const list = byDay.get(d) ?? []
                        const colours = [...new Set(list.map((p) => p.colour ?? 'var(--chart-1)'))].slice(0, 3)
                        return (
                          <td key={d} role="gridcell" className="p-0">
                            <button
                              type="button"
                              data-date={d}
                              tabIndex={d === here ? 0 : -1}
                              aria-label={`${longDate(d)}, ${list.length ? tr('{n} planned', { n: list.length }) : tr('nothing planned')}`}
                              aria-current={d === today ? 'date' : undefined}
                              aria-haspopup="dialog"
                              aria-expanded={open === d}
                              onKeyDown={(e) => press(e, d)}
                              onClick={() => { setAt(d); setOpen(d) }}
                              className={cx('mx-auto flex h-9 w-full max-w-10 @3xl:h-8 flex-col items-center rounded-lg pt-0.5 @3xl:pt-0 text-[0.8125rem] hover:bg-fill max-sm:h-11 max-sm:text-sm', open === d && 'bg-fill-strong')}
                            >
                              <span className={cx('grid size-6 place-items-center rounded-full', d === today && 'bg-act font-[620] text-on-act')}>{Number(d.slice(8))}</span>
                              <span aria-hidden className="mt-0.5 flex gap-0.5 @3xl:mt-0">{colours.map((c) => <i key={c} className="size-1.5 rounded-full" style={{ background: c }} />)}</span>
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )
        })}
      </div>
      <Popover.Root open={!!open} onOpenChange={(o) => !o && setOpen(undefined)}>
        <Popover.Portal>
          <Popover.Positioner anchor={() => (open ? cell(open) : null)} sideOffset={6} collisionPadding={8} className="z-30">
            <Popover.Popup finalFocus={() => cell(here)} aria-label={open && longDate(open)} className="pop-motion w-76 max-w-[calc(100vw-1rem)] rounded-xl bg-pop p-2 shadow-pop outline-none">
              {open && children(open, byDay.get(open) ?? [], () => setOpen(undefined))}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
