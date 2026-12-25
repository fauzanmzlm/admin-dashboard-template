import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import { tr } from '@/lib/i18n'
import { ChartFrame, colourOf, type Row, type Series, tick, Tip } from './frame'

/** Compares the shape of two or three things over the same scores. */
export function Spider({ label, data, x, series, most }: { label: string; data: Row[]; x: string; series: Series[]; most: number }) {
  return (
    <ChartFrame label={label} legend={series.map((s, i) => ({ name: s.name, colour: colourOf(s, i) }))} numbers={{ head: [tr('Score'), ...series.map((s) => s.name)], rows: data.map((r) => [r[x] ?? '', ...series.map((s) => r[s.key] ?? '')]) }}>
      <div dir="ltr" className="h-72">
        <ResponsiveContainer>
          <RadarChart data={data} outerRadius="76%" accessibilityLayer title={label}>
            <PolarGrid stroke="var(--line)" />
            <PolarAngleAxis dataKey={x} tick={tick} />
            <PolarRadiusAxis domain={[0, most]} tick={false} axisLine={false} />
            <Tooltip isAnimationActive={false} content={({ active, payload, label: at }) => active && payload?.length ? <Tip title={at} rows={payload.map((p) => ({ name: String(p.name), value: `${p.value} of ${most}`, colour: p.color }))} /> : null} />
            {series.map((s, i) => <Radar key={s.key} name={s.name} dataKey={s.key} stroke={colourOf(s, i)} strokeWidth={2} fill={colourOf(s, i)} fillOpacity={0.12} dot={{ r: 3, fillOpacity: 1 }} isAnimationActive={false} />)}
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </ChartFrame>
  )
}
