import { useState } from 'react'
import { addDays, longDate, monthName, weekday } from '@/lib/dates'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'

/** `most` is how much colour the fullest square gets. Squares with text stay paler, so the text is easy to read. */
const shade = (share: number, most = 100) => (share > 0 ? `color-mix(in oklab, var(--chart-1) ${Math.round(10 + share * (most - 10))}%, var(--panel))` : 'var(--fill)')

function Scale({ low, high, most }: { low: string; high: string; most?: number }) {
  return (
    <div aria-hidden className="mt-4 flex items-center justify-end gap-2 text-[0.8125rem] text-ink-2">
      {low}
      <span className="flex gap-0.5">{[0, 0.1, 0.4, 0.7, 1].map((s) => <i key={s} className="size-3.5 rounded-[3px]" style={{ background: shade(s, most) }} />)}</span>
      {high}
    </div>
  )
}

type HeatProps = { label: string; columns: string[]; rows: { name: string; values: number[] }[]; format?: (n: number) => string; /** Writes the value in each cell. */ showValues?: boolean }

/** A table where darker means more. */
export function Heatmap({ label, columns, rows, format = count, showValues }: HeatProps) {
  const [at, setAt] = useState<[number, number]>()
  const all = rows.flatMap((r) => r.values)
  const [low, high] = [Math.min(...all), Math.max(...all)]
  const share = (n: number) => (high === low ? 1 : (n - low) / (high - low))
  const row = at && rows[at[0]]
  const most = showValues ? 60 : 100
  return (
    <div className="w-full min-w-0">
      <p className="min-h-6 text-ink-2">{row && at ? `${row.name}, ${columns[at[1]]}: ${format(row.values[at[1]] ?? 0)}` : tr('Point at a square to read it.')}</p>
      <div role="region" aria-label={tr('{label}, scrolls sideways', { label })} tabIndex={0} className="relative mt-2 overflow-x-auto -outline-offset-2">
        <table className="w-full min-w-105 table-fixed border-separate border-spacing-0.5" onPointerLeave={() => setAt(undefined)}>
          <caption className="sr-only">{label}</caption>
          <thead><tr><td className="w-24" />{columns.map((c) => <th key={c} scope="col" className="pb-1 text-center text-[0.8125rem] font-[450] text-ink-2">{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, y) => (
              <tr key={r.name}>
                <th scope="row" className="truncate pe-2 text-start text-[0.8125rem] font-[450] text-ink-2">{r.name}</th>
                {r.values.map((n, x) => (
                  <td key={x} onPointerEnter={() => setAt([y, x])} className="h-9 rounded-[3px] text-center text-[0.8125rem] hover:ring-2 hover:ring-ink" style={{ background: shade(0.02 + share(n) * 0.98, most) }}>
                    <span className={showValues ? undefined : 'sr-only'}>{format(n)}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Scale low={format(low)} high={format(high)} most={most} />
    </div>
  )
}

/** One square for each day of a year, a column for each week. */
export function YearMap({ label, from, values, format = count }: { label: string; from: string; values: number[]; format?: (n: number) => string }) {
  const [at, setAt] = useState<number>()
  const lead = weekday(from)
  const most = Math.max(...values)
  const weeks = Math.ceil((values.length + lead) / 7)
  const months = values.flatMap((_, i) => {
    const day = addDays(from, i)
    return day.endsWith('-01') ? [{ name: monthName(day).slice(0, 3), week: Math.floor((i + lead) / 7) }] : []
  })
  const byMonth = Object.entries(Object.groupBy(values.map((v, i) => ({ v, month: monthName(addDays(from, i)) })), (d) => d.month))
  return (
    <div className="w-full min-w-0">
      <p className="min-h-6 text-ink-2">{at === undefined ? tr('Point at a day to read it.') : `${longDate(addDays(from, at))}: ${format(values[at] ?? 0)}`}</p>
      <div role="region" aria-label={tr('{label}, scrolls sideways', { label })} tabIndex={0} className="relative mt-2 overflow-x-auto pb-1 -outline-offset-2">
        <div aria-hidden className="w-max min-w-full" onPointerLeave={() => setAt(undefined)}>
          <div className="relative ms-9 h-5 text-[0.75rem] text-ink-2">{months.map((m) => <span key={m.name} className="absolute" style={{ insetInlineStart: m.week * 14 }}>{m.name}</span>)}</div>
          <div className="flex">
            <div className="grid w-9 grid-rows-7 gap-0.5 text-[0.75rem] leading-3 text-ink-2">{[tr('Mon'), '', tr('Wed'), '', tr('Fri'), '', ''].map((d, i) => <span key={i} className="h-3">{d}</span>)}</div>
            <div className="grid grid-flow-col grid-rows-7 gap-0.5" style={{ gridTemplateColumns: `repeat(${weeks}, 0.75rem)` }}>
              {Array.from({ length: lead }, (_, i) => <i key={`gap${i}`} />)}
              {values.map((v, i) => <i key={i} onPointerEnter={() => setAt(i)} className="size-3 rounded-[2px] hover:ring-2 hover:ring-ink" style={{ background: shade(v / most) }} />)}
            </div>
          </div>
        </div>
      </div>
      <Scale low={format(0)} high={format(most)} />
      <table className="sr-only"><caption>{tr('{label}, by month', { label })}</caption><tbody>{byMonth.map(([month, days]) => <tr key={month}><th scope="row">{month}</th><td>{format((days ?? []).reduce((sum, d) => sum + d.v, 0))}</td></tr>)}</tbody></table>
    </div>
  )
}
