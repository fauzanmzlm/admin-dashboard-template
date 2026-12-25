import { type PointerEvent as Press, type RefObject, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { calendars, type ReadyMade, readyMade } from '@/demo/calendar'
import { now, today } from '@/demo/data'
import { cx } from '@/lib/cx'
import { addDays, dayName, longDate } from '@/lib/dates'
import { clock, day as dayAndMonth } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { swallowClick } from '@/lib/swallow-click'
import type { Happening } from './events'
import { Dot } from './form'

const colourOf = (r: ReadyMade) => calendars.find((c) => c.id === r.calendar)?.colour
type Drop = { day: string; from?: number; to?: number }
type Held = { of: ReadyMade; x: number; y: number; drop?: Drop; at?: { left: number; top: number; width: number; height: number } }

/** Finds the day under the pointer, and the time when it is over the hours. */
function under(area: HTMLElement, x: number, y: number, of: ReadyMade): Pick<Held, 'drop' | 'at'> {
  const spot = document.elementsFromPoint(x, y).map((n) => n.closest<HTMLElement>('[data-day]')).find((n) => n && area.contains(n))
  const day = spot?.dataset.day
  if (!spot || !day) return {}
  const box = spot.getBoundingClientRect()
  const [first, last] = (spot.dataset.hours ?? '').split(' ').map(Number)
  const hours = of.hours
  if (first === undefined || last === undefined || Number.isNaN(last) || !hours) {
    // Only the part of the column that shows.
    const edge = area.getBoundingClientRect()
    const top = Math.max(box.top, edge.top)
    return { drop: { day, ...(hours && { from: 9, to: 9 + hours }) }, at: { left: box.left, top, width: box.width, height: Math.min(box.bottom, edge.bottom) - top } }
  }
  const tall = box.height / (last - first)
  const from = Math.max(first, Math.min(last - hours, Math.round((first + (y - box.top) / tall) * 4) / 4))
  return { drop: { day, from, to: from + hours }, at: { left: box.left, top: box.top + (from - first) * tall, width: box.width, height: hours * tall } }
}

/** Events people add often. A mouse drags one onto a day, and a press opens it in the form. */
export function ReadyMades({ area, onDrop, onPick }: { area?: RefObject<HTMLElement | null>; onDrop?: (of: ReadyMade, to: Drop) => void; onPick: (of: ReadyMade) => void }) {
  const [held, setHeld] = useState<Held>()
  const stop = useRef<AbortController>(undefined)
  useEffect(() => () => stop.current?.abort(), [])

  const grab = (e: Press, of: ReadyMade) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !onDrop) return
    const start = { x: e.clientX, y: e.clientY }
    let last: Held | undefined
    stop.current?.abort()
    const end = new AbortController()
    stop.current = end
    const finish = () => {
      end.abort()
      setHeld(undefined)
      if (last) swallowClick()
    }
    const options = { signal: end.signal }
    window.addEventListener('pointermove', (m) => {
      if (!last && Math.hypot(m.clientX - start.x, m.clientY - start.y) < 5) return
      last = { of, x: m.clientX, y: m.clientY, ...(area?.current && under(area.current, m.clientX, m.clientY, of)) }
      setHeld(last)
    }, options)
    window.addEventListener('pointerup', () => {
      finish()
      if (last?.drop) onDrop(of, last.drop)
    }, options)
    window.addEventListener('pointercancel', finish, options)
    window.addEventListener('keydown', (k) => k.key === 'Escape' && finish(), options)
  }

  return (
    <section aria-label={tr('Ready-made events')}>
      <h2 className="text-sm font-[560]">{tr('Ready-made')}</h2>
      <p className="mt-0.5 mb-2.5 text-[0.8125rem] text-ink-2">{onDrop ? tr('Drag one onto a day, or press it.') : tr('Press one to add it.')}</p>
      <ul className="flex flex-wrap gap-1.5">
        {readyMade.map((r) => (
          <li key={r.title}>
            <button type="button" onPointerDown={(e) => grab(e, r)} onClick={() => onPick(r)} className={cx('flex h-8 items-center gap-2 rounded-lg px-2.5 text-[0.8125rem] font-[560] ring-1 ring-line ring-inset select-none hover:bg-fill max-sm:h-10', onDrop && 'cursor-grab', held?.of === r && 'opacity-45')}><Dot colour={colourOf(r)} />{r.title}</button>
          </li>
        ))}
      </ul>
      {held && createPortal(
        <div aria-hidden className="pointer-events-none fixed inset-0 z-50 cursor-grabbing">
          {held.at && <div className="absolute rounded-md bg-fill-strong/70 ring-2 ring-act ring-inset" style={held.at} />}
          <div className="absolute flex h-8 items-center gap-2 rounded-lg bg-pop px-2.5 text-[0.8125rem] font-[560] whitespace-nowrap shadow-pop" style={{ left: held.x + 10, top: held.y + 10 }}>
            <Dot colour={colourOf(held.of)} />{held.of.title}
            {held.drop && <span className="font-[450] text-ink-2">{dayAndMonth(held.drop.day)}{held.drop.from !== undefined && `, ${clock(held.drop.from)}`}</span>}
          </div>
        </div>, document.body)}
    </section>
  )
}

/** The next few things, from now. */
export function ComingUp({ list, open }: { list: Happening[]; open: (h: Happening) => void }) {
  const next = list.filter((h) => (h.allDay ? (h.last ?? h.day) >= today : h.day > today || h.to > now)).slice(0, 4)
  const when = (h: Happening) => {
    const day = h.day <= today ? tr('Today') : h.day === addDays(today, 1) ? tr('Tomorrow') : `${dayName(h.day).slice(0, 3)} ${dayAndMonth(h.day)}`
    return `${day}, ${h.last && h.last !== h.day ? tr('until {last}', { last: dayAndMonth(h.last) }) : h.allDay ? tr('all day') : clock(h.from)}`
  }
  return (
    <section aria-label={tr('Coming up')}>
      <h2 className="mb-1 text-sm font-[560]">{tr('Coming up')}</h2>
      {next.length ? (
        <ul className="-mx-2">
          {next.map((h) => (
            <li key={h.id}>
              <button type="button" title={longDate(h.day)} onClick={() => open(h)} className="flex w-full items-baseline gap-2.5 rounded-lg px-2 py-1.5 text-start hover:bg-fill">
                <Dot colour={h.colour} /><span className="min-w-0"><span className="block truncate font-[560]">{h.title}</span><span className="text-[0.8125rem] text-ink-2">{when(h)}</span></span>
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="text-ink-2">{tr('Nothing in the next two months.')}</p>}
    </section>
  )
}
