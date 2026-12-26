import { ArrowLeftIcon, ArrowRightIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Area, Bar, CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { Button } from '../button'
import { ChartFrame, colourOf, type Row, type Series, short, TALL, Tip, useHidden, xAxis, yAxis } from './frame'

type Props = {
  label: string
  data: Row[]
  /** Which value names each row, such as the month. */
  x: string
  height?: number
  /** Writes a value for people, such as RM40. */
  format?: (n: number) => string
  /** A fixed line to compare against. */
  goal?: { value: number; name: string }
  /** The lowest and highest value on the scale. Bars should start at 0. */
  range?: [number | 'auto', number | 'auto']
  bars?: Series[]
  lines?: Series[]
  areas?: Series[]
  /** Piles bars or areas on top of each other. */
  stacked?: boolean
  /** Bars that grow sideways, for long names. */
  sideways?: boolean
  /** Straight steps between points, for values that jump. */
  steps?: boolean
  /** Marks one place along the chart with a few words. `at` is a value of `x`. */
  notes?: { at: string; text: string }[]
  /** Lets people drag over a part to look closer. Buttons do the same without a mouse. */
  zoom?: boolean
  /** A menu to fill the window, and to save the chart as a picture or its numbers as a file. */
  tools?: boolean
}

/** Bars, lines and areas on one scale. Mix them only when they share a unit. */
export function AxisChart({ label, data, x, height = 260, format = count, goal, range = [0, 'auto'], bars = [], lines = [], areas = [], stacked, sideways, steps, notes = [], zoom, tools }: Props) {
  const [{ dir }] = useSettings()
  const rtl = dir === 'rtl'
  const all = [...bars, ...areas, ...lines]
  const paint = new Map(all.map((s, i) => [s.key, colourOf(s, i)]))
  const [hidden, onHide] = useHidden(all.map((s) => s.name))
  const seen = (s: Series) => !hidden.has(s.name)
  const [part, setPart] = useState<[number, number]>()
  const [drag, setDrag] = useState<[number, number]>()
  const [from, to] = [Math.max(0, part?.[0] ?? 0), Math.min(data.length - 1, part?.[1] ?? data.length - 1)]
  const rows = zoom ? data.slice(from, to + 1) : data
  const wide = to - from + 1
  // At least three points, so there is always something to see.
  const show = (a: number, b: number) => {
    const long = Math.min(data.length, Math.max(3, b - a + 1))
    const first = Math.min(data.length - long, Math.max(0, a))
    setPart(long === data.length ? undefined : [first, first + long - 1])
  }
  // On a narrow scale such as 1,000 to 1,060, short numbers would all read 1k.
  const mark = typeof range[0] === 'number' && typeof range[1] === 'number' && range[1] - range[0] < 1000 ? count : short
  const name = (i: number) => rows[i]?.[x]
  const curve = steps ? 'stepAfter' : 'linear'
  const names = sideways ? { type: 'category' as const, dataKey: x, width: 116, interval: 0 as const, orientation: rtl ? ('right' as const) : ('left' as const) } : undefined
  return (
    <ChartFrame
      label={label}
      line={!bars.length && !areas.length}
      legend={all.map((s) => ({ name: s.name, colour: paint.get(s.key) ?? '', dashed: s.dashed }))}
      {...{ hidden, onHide, tools }}
      numbers={{ head: [x.charAt(0).toUpperCase() + x.slice(1), ...all.map((s) => s.name)], rows: data.map((r) => [r[x] ?? '', ...all.map((s) => (typeof r[s.key] === 'number' ? format(Number(r[s.key])) : '–'))]) }}
    >
      {(tall) => (<>
      {zoom && (
        <div data-no-picture className="mb-2 flex flex-wrap items-center gap-1">
          <p aria-live="polite" className="me-auto text-[0.8125rem] text-ink-2">{part ? tr('{from} to {to}', { from: String(name(0)), to: String(name(rows.length - 1)) }) : tr('Drag over a part to look closer')}</p>
          <div className="flex items-center gap-1">
          {part && <Button look="quiet" size="small" onClick={() => setPart(undefined)}>{tr('Show everything')}</Button>}
          <Button look="quiet" size="small" icon aria-label={tr('Earlier')} disabled={from === 0} onClick={() => show(from - Math.ceil(wide / 2), to - Math.ceil(wide / 2))}><ArrowLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>
          <Button look="quiet" size="small" icon aria-label={tr('Later')} disabled={to === data.length - 1} onClick={() => show(from + Math.ceil(wide / 2), to + Math.ceil(wide / 2))}><ArrowRightIcon aria-hidden className="rtl:-scale-x-100" /></Button>
          <Button look="quiet" size="small" icon aria-label={tr('Zoom out')} disabled={!part} onClick={() => show(from - Math.ceil(wide / 2), to + Math.ceil(wide / 2))}><MagnifyingGlassMinusIcon aria-hidden /></Button>
          <Button look="quiet" size="small" icon aria-label={tr('Zoom in')} disabled={wide <= 3} onClick={() => show(from + Math.floor(wide / 4), to - Math.floor(wide / 4))}><MagnifyingGlassPlusIcon aria-hidden /></Button>
          </div>
        </div>
      )}
      <div dir="ltr" style={{ height: tall ? TALL : height }} className={zoom ? 'select-none' : undefined}>
        <ResponsiveContainer>
          <ComposedChart
            {...(zoom && {
              onMouseDown: (e) => { const i = Number(e.activeTooltipIndex ?? Number.NaN); if (!Number.isNaN(i)) setDrag([i, i]) },
              onMouseMove: (e) => { const i = Number(e.activeTooltipIndex ?? Number.NaN); if (drag && !Number.isNaN(i)) setDrag([drag[0], i]) },
              onMouseUp: () => { if (drag && Math.abs(drag[1] - drag[0]) > 1) show(from + Math.min(...drag), from + Math.max(...drag)); setDrag(undefined) },
              onMouseLeave: () => setDrag(undefined),
            })}
            data={rows} layout={sideways ? 'vertical' : 'horizontal'} margin={{ top: notes.length ? 24 : 8, right: rtl && !sideways ? 0 : 12, bottom: 0, left: rtl && sideways ? 12 : 0 }} barGap={2} barCategoryGap="28%" accessibilityLayer title={label}>
            <CartesianGrid vertical={!!sideways} horizontal={!sideways} syncWithTicks stroke="var(--line)" />
            {sideways ? <XAxis {...yAxis} type="number" height={24} reversed={rtl} domain={range} tickFormatter={mark} /> : <XAxis {...xAxis} dataKey={x} reversed={rtl} />}
            {sideways ? <YAxis {...yAxis} {...names} /> : <YAxis {...yAxis} orientation={rtl ? 'right' : 'left'} domain={range} tickFormatter={mark} />}
            <Tooltip
              isAnimationActive={false}
              cursor={bars.length ? { fill: 'var(--fill)' } : { stroke: 'var(--edge)' }}
              content={({ active, payload, label: at }) => {
                const row = payload?.[0]?.payload as Row | undefined
                return active && row ? <Tip title={at} rows={all.filter((s) => seen(s) && typeof row[s.key] === 'number').map((s) => ({ name: s.name, colour: paint.get(s.key), value: format(Number(row[s.key])) }))} /> : null
              }}
            />
            {areas.filter(seen).map((s) => <Area key={s.key} dataKey={s.key} type={curve} stackId={stacked ? 'a' : undefined} stroke={paint.get(s.key)} strokeWidth={2} fill={paint.get(s.key)} fillOpacity={stacked ? 0.75 : 0.14} activeDot={{ r: 4, stroke: 'var(--panel)', strokeWidth: 2 }} isAnimationActive={false} />)}
            {bars.filter(seen).map((s, i, kept) => <Bar key={s.key} dataKey={s.key} stackId={stacked ? 'b' : undefined} fill={paint.get(s.key)} maxBarSize={sideways ? 18 : 28} stroke={stacked ? 'var(--panel)' : undefined} strokeWidth={stacked ? 1.5 : 0} radius={!stacked || i === kept.length - 1 ? (sideways ? [0, 3, 3, 0] : [3, 3, 0, 0]) : 0} isAnimationActive={false} />)}
            {lines.filter(seen).map((s) => <Line key={s.key} dataKey={s.key} type={curve} stroke={paint.get(s.key)} strokeWidth={2} strokeDasharray={s.dashed ? '5 4' : undefined} dot={false} activeDot={{ r: 4, stroke: 'var(--panel)', strokeWidth: 2 }} isAnimationActive={false} />)}
            {goal && <ReferenceLine y={sideways ? undefined : goal.value} x={sideways ? goal.value : undefined} stroke="var(--ink)" strokeDasharray="3 3" label={{ value: `${goal.name}, ${format(goal.value)}`, position: 'insideTopLeft', fill: 'var(--ink-2)', fontSize: 12 }} />}
            {notes.filter((n) => rows.some((r) => r[x] === n.at)).map((n) => <ReferenceLine key={n.at} x={sideways ? undefined : n.at} y={sideways ? n.at : undefined} stroke="var(--ink-3)" label={{ value: n.text, position: sideways ? 'insideTopLeft' : 'top', fill: 'var(--ink)', fontSize: 12 }} />)}
            {drag && <ReferenceArea x1={name(drag[0])} x2={name(drag[1])} fill="var(--ink)" fillOpacity={0.1} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {notes.length > 0 && <ul className="sr-only">{notes.map((n) => <li key={n.at}>{n.at}: {n.text}</li>)}</ul>}
      </>)}
    </ChartFrame>
  )
}
