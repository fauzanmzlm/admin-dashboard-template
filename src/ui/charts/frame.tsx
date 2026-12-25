import { type ReactNode, useId, useState } from 'react'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { locale, tr } from '@/lib/i18n'
import { Button } from '../button'

export type Series = {
  /** The name of the value in each row of data. */
  key: string
  name: string
  /** A theme colour, such as var(--chart-1). */
  colour?: string
  /** A thin broken line, for plans and targets. */
  dashed?: boolean
}
export type Row = Record<string, string | number>
export type Numbers = { head: string[]; rows: (string | number)[][] }

export const palette = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)']
export const colourOf = (s: Series, i: number) => s.colour ?? palette[i % palette.length] ?? 'var(--chart-1)'

/** The parts every axis chart shares, so they all look alike. */
export const tick = { fill: 'var(--ink-3)', fontSize: 12 }
export const xAxis = { tickLine: false, axisLine: { stroke: 'var(--edge)' }, tick, interval: 'equidistantPreserveStart', minTickGap: 6 } as const
export const yAxis = { width: 44, tickLine: false, axisLine: false, tick } as const
export const short = (n: number) => (Math.abs(n) >= 1000 ? `${(n / 1000).toLocaleString(locale, { maximumFractionDigits: 1 })}k` : count(n))

export function Legend({ items, line }: { items: { name: string; colour: string; dashed?: boolean }[]; line?: boolean }) {
  return (
    <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-ink-2">
      {items.map((i) => (
        <li key={i.name} className="flex items-center gap-1.5">
          {i.dashed || line ? <i aria-hidden className={cx('w-4 border-t-2', i.dashed && 'border-dashed')} style={{ borderColor: i.colour }} /> : <i aria-hidden className="size-2.5 rounded-xs" style={{ background: i.colour }} />}
          {i.name}
        </li>
      ))}
    </ul>
  )
}

/** The small card beside the pointer. */
export function Tip({ title, rows }: { title?: ReactNode; rows: { name: string; value: ReactNode; colour?: string }[] }) {
  return (
    <div className="rounded-lg bg-pop px-3 py-2 text-[0.8125rem] shadow-pop">
      {title && <p className="mb-0.5 font-[560]">{title}</p>}
      {rows.map((r) => (
        <p key={r.name} className="flex items-center gap-2">
          {r.colour && <i aria-hidden className="size-2 rounded-xs" style={{ background: r.colour }} />}
          <span className="flex-1 text-ink-2">{r.name}</span>
          <span className="ps-3 font-[560]">{r.value}</span>
        </p>
      ))}
    </div>
  )
}

/** Holds a chart, its legend, and the same numbers as a table for anyone who can't or won't read the picture. */
export function ChartFrame({ label, legend, line, numbers, children, className }: { label: string; legend?: { name: string; colour: string; dashed?: boolean }[]; line?: boolean; numbers: Numbers; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <figure aria-label={label} className={cx('w-full min-w-0', className)}>
      {legend && legend.length > 1 && <Legend items={legend} line={line} />}
      {children}
      <div className="mt-2 flex justify-end">
        <Button look="quiet" size="small" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? tr('Hide the numbers') : tr('Show the numbers')}</Button>
      </div>
      <div id={id} role="region" aria-label={tr('{label}, numbers', { label })} tabIndex={open ? 0 : undefined} className={open ? 'mt-2 max-h-64 overflow-auto rounded-lg ring-1 ring-line' : 'sr-only'}>
        <table className="w-full text-[0.8125rem]">
          <caption className="sr-only">{label}</caption>
          <thead><tr>{numbers.head.map((h, i) => <th key={h} scope="col" className={cx('sticky top-0 bg-side px-3 py-1.5 font-[450] text-ink-2', i ? 'text-end' : 'text-start')}>{h}</th>)}</tr></thead>
          <tbody>
            {numbers.rows.map((r, y) => (
              <tr key={y} className="border-t border-line">
                {r.map((v, x) => (x ? <td key={x} className="px-3 py-1.5 text-end">{typeof v === 'number' ? count(v) : v}</td> : <th key={x} scope="row" className="px-3 py-1.5 text-start font-[450]">{v}</th>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
