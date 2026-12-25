import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { shipped } from '@/demo/data'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { Button, ButtonGroup } from '@/ui/button'
import { Fetched } from '@/ui/fetched'
import { Panel } from '@/ui/panel'

type Month = (typeof shipped)[number]

function Hint({ active, payload }: { active?: boolean; payload?: readonly { payload?: Month }[] }) {
  const m = payload?.[0]?.payload
  if (!active || !m) return null
  return (
    <div className="rounded-lg bg-pop px-3 py-2 text-[0.8125rem] shadow-pop">
      <p className="font-[560]">{m.month}</p>
      <p>2026: {count(m.tiles)}</p>
      <p className="text-ink-2">2025: {count(m.before)}</p>
    </div>
  )
}

function Years({ months }: { months: Month[] }) {
  const [{ dir }] = useSettings()
  const rtl = dir === 'rtl'
  const sum = (key: 'tiles' | 'before') => months.reduce((total, m) => total + m[key], 0)
  const best = months.reduce((a, b) => (b.tiles > a.tiles ? b : a))
  const facts = [
    ['2026', count(sum('tiles')), 'var(--chart-1)'],
    ['2025', count(sum('before')), 'var(--edge)'],
    [tr('Best month'), best.month, undefined],
  ] as const
  return (
    <>
      <dl className="flex flex-wrap gap-x-8 gap-y-3">
        {facts.map(([name, value, colour]) => (
          <div key={name}>
            <dt className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2">{colour && <i aria-hidden className="size-2.5 rounded-xs" style={{ background: colour }} />}{name}</dt>
            <dd className="text-xl font-[540] tracking-tight">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="relative mt-5 min-h-64 flex-1" dir="ltr">
        <div className="absolute inset-0">
        <ResponsiveContainer>
          <BarChart data={months} margin={{ top: 4, right: 0, bottom: 0, left: 0 }} barGap={2} accessibilityLayer title={tr('Tiles shipped each month, 2026 beside 2025')}>
            <CartesianGrid vertical={false} syncWithTicks stroke="var(--line)" />
            <XAxis dataKey="month" reversed={rtl} tickLine={false} axisLine={{ stroke: 'var(--edge)' }} tick={{ fill: 'var(--ink-3)', fontSize: 12 }} interval="equidistantPreserveStart" minTickGap={6} />
            <YAxis orientation={rtl ? 'right' : 'left'} width={36} tickLine={false} axisLine={false} tick={{ fill: 'var(--ink-3)', fontSize: 12 }} ticks={[0, 20000, 40000, 60000]} domain={[0, 65000]} tickFormatter={(v: number) => (v ? `${v / 1000}k` : '0')} />
            <Tooltip content={<Hint />} cursor={{ fill: 'var(--fill)' }} isAnimationActive={false} />
            <Bar dataKey="before" fill="var(--edge)" maxBarSize={14} radius={[2, 2, 0, 0]} isAnimationActive={false} />
            <Bar dataKey="tiles" fill="var(--chart-1)" maxBarSize={14} radius={[2, 2, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
        </div>
      </div>
    </>
  )
}

export function TwoYears() {
  const [length, setLength] = useState(12)
  return (
    <Panel
      title={tr('Tiles shipped, this year and last')}
      className="flex h-full flex-col"
      aside={
        <ButtonGroup label={tr('Months shown')}>
          {([[6, tr('6 months')], [12, tr('Year')]] as const).map(([value, name]) => (
            <Button key={value} look="secondary" size="small" aria-pressed={length === value} className="aria-pressed:bg-fill-strong" onClick={() => setLength(value)}>{name}</Button>
          ))}
        </ButtonGroup>
      }
    >
      <Fetched path="/shipped" what={tr('The yearly chart')} empty={tr('Months show up here once tiles ship.')} className="h-80">
        {(months) => <Years months={months.slice(-length)} />}
      </Fetched>
    </Panel>
  )
}
