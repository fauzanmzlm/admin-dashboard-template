import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis } from 'recharts'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { ChartFrame, palette, TALL, tick, Tip, useHidden } from './frame'

export type Dot = { name: string; x: number; y: number; size?: number }
type Axis = { name: string; format?: (n: number) => string; range?: [number, number]; ticks?: number[] }

/** One dot for each thing, placed by two values. Add a size for a third. */
export function Dots({ label, groups, x, y, size, tools }: { label: string; groups: { name: string; dots: Dot[] }[]; x: Axis; y: Axis; size?: Axis; tools?: boolean }) {
  const [{ dir }] = useSettings()
  const rtl = dir === 'rtl'
  const [hidden, onHide] = useHidden(groups.map((g) => g.name))
  const write = (axis: Axis, n: number) => axis.format?.(n) ?? String(n)
  return (
    <ChartFrame label={label} {...{ hidden, onHide, tools }} legend={groups.map((g, i) => ({ name: g.name, colour: palette[i] ?? '' }))} numbers={{ head: [tr('Name'), x.name, y.name, ...(size ? [size.name] : [])], rows: groups.flatMap((g) => g.dots.map((d) => [d.name, write(x, d.x), write(y, d.y), ...(size ? [write(size, d.size ?? 0)] : [])])) }}>
      {(tall) => <div dir="ltr" style={{ height: tall ? TALL : 288 }}>
        <ResponsiveContainer>
          <ScatterChart margin={{ top: 8, right: 12, bottom: 18, left: rtl ? 12 : 8 }} accessibilityLayer title={label}>
            <CartesianGrid stroke="var(--line)" />
            <XAxis type="number" dataKey="x" reversed={rtl} domain={x.range ?? ['auto', 'auto']} ticks={x.ticks} tickLine={false} axisLine={{ stroke: 'var(--edge)' }} tick={tick} tickFormatter={(n: number) => write(x, n)} label={{ value: x.name, position: 'bottom', offset: 2, fill: 'var(--ink-2)', fontSize: 12 }} />
            <YAxis type="number" dataKey="y" orientation={rtl ? 'right' : 'left'} width={52} domain={y.range ?? ['auto', 'auto']} ticks={y.ticks} tickLine={false} axisLine={false} tick={tick} tickFormatter={(n: number) => write(y, n)} label={{ value: y.name, angle: -90, position: rtl ? 'insideRight' : 'insideLeft', style: { textAnchor: 'middle' }, fill: 'var(--ink-2)', fontSize: 12 }} />
            <ZAxis dataKey="size" domain={size ? [0, 'dataMax'] : undefined} range={size ? [0, 900] : [64, 64]} />
            <Tooltip
              isAnimationActive={false}
              cursor={false}
              content={({ active, payload }) => {
                const d = payload?.[0]?.payload as Dot | undefined
                return active && d ? <Tip title={d.name} rows={[{ name: x.name, value: write(x, d.x) }, { name: y.name, value: write(y, d.y) }, ...(size ? [{ name: size.name, value: write(size, d.size ?? 0) }] : [])]} /> : null
              }}
            />
            {groups.map((g, i) => !hidden.has(g.name) && <Scatter key={g.name} name={g.name} data={g.dots} fill={palette[i]} fillOpacity={0.75} stroke="var(--panel)" strokeWidth={1.5} isAnimationActive={false} />)}
          </ScatterChart>
        </ResponsiveContainer>
      </div>}
    </ChartFrame>
  )
}
