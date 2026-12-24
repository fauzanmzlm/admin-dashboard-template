import { Area, Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { count } from '@/lib/format'
import { useSettings } from '@/lib/settings'
import { ChartFrame, colourOf, type Row, type Series, short, Tip, xAxis, yAxis } from './frame'

type Props = {
  label: string
  data: Row[]
  /** Which value names each row, such as the month. */
  x: string
  height?: number
  /** Writes a value for people, such as €40. */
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
}

/** Bars, lines and areas on one scale. Mix them only when they share a unit. */
export function AxisChart({ label, data, x, height = 260, format = count, goal, range = [0, 'auto'], bars = [], lines = [], areas = [], stacked, sideways, steps }: Props) {
  const [{ dir }] = useSettings()
  const rtl = dir === 'rtl'
  const all = [...bars, ...areas, ...lines]
  const paint = new Map(all.map((s, i) => [s.key, colourOf(s, i)]))
  const curve = steps ? 'stepAfter' : 'linear'
  const names = sideways ? { type: 'category' as const, dataKey: x, width: 116, interval: 0 as const, orientation: rtl ? ('right' as const) : ('left' as const) } : undefined
  return (
    <ChartFrame
      label={label}
      line={!bars.length && !areas.length}
      legend={all.map((s) => ({ name: s.name, colour: paint.get(s.key) ?? '', dashed: s.dashed }))}
      numbers={{ head: [x.charAt(0).toUpperCase() + x.slice(1), ...all.map((s) => s.name)], rows: data.map((r) => [r[x] ?? '', ...all.map((s) => (typeof r[s.key] === 'number' ? format(Number(r[s.key])) : '–'))]) }}
    >
      <div dir="ltr" style={{ height }}>
        <ResponsiveContainer>
          <ComposedChart data={data} layout={sideways ? 'vertical' : 'horizontal'} margin={{ top: 8, right: rtl && !sideways ? 0 : 12, bottom: 0, left: rtl && sideways ? 12 : 0 }} barGap={2} barCategoryGap="28%" accessibilityLayer title={label}>
            <CartesianGrid vertical={!!sideways} horizontal={!sideways} syncWithTicks stroke="var(--line)" />
            {sideways ? <XAxis {...yAxis} type="number" height={24} reversed={rtl} domain={range} tickFormatter={short} /> : <XAxis {...xAxis} dataKey={x} reversed={rtl} />}
            {sideways ? <YAxis {...yAxis} {...names} /> : <YAxis {...yAxis} orientation={rtl ? 'right' : 'left'} domain={range} tickFormatter={short} />}
            <Tooltip
              isAnimationActive={false}
              cursor={bars.length ? { fill: 'var(--fill)' } : { stroke: 'var(--edge)' }}
              content={({ active, payload, label: at }) => {
                const row = payload?.[0]?.payload as Row | undefined
                return active && row ? <Tip title={at} rows={all.filter((s) => typeof row[s.key] === 'number').map((s) => ({ name: s.name, colour: paint.get(s.key), value: format(Number(row[s.key])) }))} /> : null
              }}
            />
            {areas.map((s) => <Area key={s.key} dataKey={s.key} type={curve} stackId={stacked ? 'a' : undefined} stroke={paint.get(s.key)} strokeWidth={2} fill={paint.get(s.key)} fillOpacity={stacked ? 0.75 : 0.14} activeDot={{ r: 4, stroke: 'var(--panel)', strokeWidth: 2 }} isAnimationActive={false} />)}
            {bars.map((s, i) => <Bar key={s.key} dataKey={s.key} stackId={stacked ? 'b' : undefined} fill={paint.get(s.key)} maxBarSize={sideways ? 18 : 28} stroke={stacked ? 'var(--panel)' : undefined} strokeWidth={stacked ? 1.5 : 0} radius={!stacked || i === bars.length - 1 ? (sideways ? [0, 3, 3, 0] : [3, 3, 0, 0]) : 0} isAnimationActive={false} />)}
            {lines.map((s) => <Line key={s.key} dataKey={s.key} type={curve} stroke={paint.get(s.key)} strokeWidth={2} strokeDasharray={s.dashed ? '5 4' : undefined} dot={false} activeDot={{ r: 4, stroke: 'var(--panel)', strokeWidth: 2 }} isAnimationActive={false} />)}
            {goal && <ReferenceLine y={sideways ? undefined : goal.value} x={sideways ? goal.value : undefined} stroke="var(--ink)" strokeDasharray="3 3" label={{ value: `${goal.name}, ${format(goal.value)}`, position: 'insideTopLeft', fill: 'var(--ink-2)', fontSize: 12 }} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}
