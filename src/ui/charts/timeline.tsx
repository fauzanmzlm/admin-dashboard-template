import { useState } from 'react'
import { ticks } from '@/lib/chart-math'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { ChartFrame, palette } from './frame'

type Bar = { name: string; from: number; to: number; colour?: string }
type Props = {
  label: string
  rows: { name: string; bars: Bar[] }[]
  /** Writes a place on the scale, such as 14:00. */
  format?: (n: number) => string
  /** Where the scale starts and ends. */
  range?: [number, number]
  /** Which places to write along the top. Give a name to write something else there. */
  marks?: (number | { at: number; name: string })[]
  /** Draws a line, such as the time now. */
  now?: { at: number; name: string }
  tools?: boolean
}

/** What ran when, one row for each thing. */
export function TimelineChart({ label, rows, format = String, range, marks, now, tools }: Props) {
  const [on, setOn] = useState<[number, number]>()
  const bars = rows.flatMap((r) => r.bars)
  const [from, to] = range ?? [Math.min(...bars.map((b) => b.from)), Math.max(...bars.map((b) => b.to))]
  const at = (n: number) => `${((Math.min(to, Math.max(from, n)) - from) / (to - from)) * 100}%`
  const row = on && rows[on[0]]
  const bar = on && row?.bars[on[1]]
  const when = (b: Bar) => tr('{from} to {to}', { from: format(b.from), to: format(b.to) })
  const written = marks?.map((m) => (typeof m === 'number' ? { at: m, name: format(m) } : m)) ?? ticks([from, to], 6).filter((m) => m >= from && m <= to).map((m) => ({ at: m, name: format(m) }))
  return (
    <ChartFrame label={label} tools={tools} headed numbers={{ head: [tr('Row'), tr('Name'), tr('From'), tr('To')], rows: rows.flatMap((r) => r.bars.map((b) => [r.name, b.name, format(b.from), format(b.to)])) }}>
      <p data-no-picture aria-live="polite" className="min-h-6 pe-10 text-ink-2">{bar && row ? `${row.name}, ${bar.name}: ${when(bar)}` : tr('Point at a bar to read it.')}</p>
      <div role="region" aria-label={tr('{label}, scrolls sideways', { label })} tabIndex={0} className="relative mt-2 overflow-x-auto pb-1 -outline-offset-2">
        <div className="grid min-w-140 grid-cols-[7rem_minmax(0,1fr)] gap-y-2 pe-4">
          <span />
          <div aria-hidden className="relative h-5 text-xs text-ink-3">{written.map((m) => <span key={m.at} className={cx('absolute whitespace-nowrap', m.at > from && 'ltr:-translate-x-1/2 rtl:translate-x-1/2')} style={{ insetInlineStart: at(m.at) }}>{m.name}</span>)}</div>
          {rows.map((r, y) => (
            <div key={r.name} className="contents">
              <p className="self-center truncate pe-3">{r.name}</p>
              <div className="relative h-9 rounded-md bg-fill">
                {written.slice(1).map((m) => <i key={m.at} aria-hidden className="absolute inset-y-0 w-px bg-panel" style={{ insetInlineStart: at(m.at) }} />)}
                {r.bars.map((b, x) => (
                  <button
                    key={`${b.name}${b.from}`}
                    type="button"
                    aria-label={`${b.name}, ${when(b)}`}
                    onPointerEnter={() => setOn([y, x])}
                    onPointerLeave={() => setOn(undefined)}
                    onFocus={() => setOn([y, x])}
                    onBlur={() => setOn(undefined)}
                    onClick={() => setOn([y, x])}
                    className="absolute inset-y-1 min-w-1.5 cursor-default overflow-hidden rounded-[5px] ps-2.5 text-start text-[0.8125rem] whitespace-nowrap"
                    style={{ insetInlineStart: at(b.from), insetInlineEnd: `calc(100% - ${at(b.to)})`, background: `color-mix(in oklab, ${b.colour ?? palette[0]} ${on?.[0] === y && on[1] === x ? 45 : 28}%, var(--panel))` }}
                  >
                    <i aria-hidden className="absolute inset-y-0 start-0 w-1" style={{ background: b.colour ?? palette[0] }} />
                    {b.name}
                  </button>
                ))}
                {now && <i aria-hidden className={cx('absolute w-0.5 bg-ink', y ? '-top-2 bottom-0' : 'inset-y-0')} style={{ insetInlineStart: at(now.at) }} />}
              </div>
            </div>
          ))}
          {now && <><span /><div className="relative h-5 text-xs font-[560]"><span className="absolute whitespace-nowrap ltr:-translate-x-1/2 rtl:translate-x-1/2" style={{ insetInlineStart: at(now.at) }}>{now.name}</span></div></>}
        </div>
      </div>
    </ChartFrame>
  )
}
