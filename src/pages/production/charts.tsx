import { useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { mix as Mix, shipped } from '@/demo/data'
import { Tile, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'

type Month = (typeof shipped)[number]

function Column({ x = 0, y = 0, width = 0, height = 0, payload }: { x?: number; y?: number; width?: number; height?: number; payload?: Month }) {
  if (!payload) return null
  const before = y + height - (payload.before / payload.tiles) * height
  const r = Math.min(4, width / 2)
  return (
    <g>
      <path d={`M${x} ${y + height}V${y + r}q0-${r} ${r}-${r}h${width - 2 * r}q${r} 0 ${r} ${r}V${y + height}z`} fill={payload.open ? 'url(#open-month)' : 'var(--chart-1)'} />
      <rect x={x - 3} y={before - 1.5} width={width + 6} height={3} rx={1.5} fill="var(--chart-2)" stroke="var(--panel)" strokeWidth={1} paintOrder="stroke" />
    </g>
  )
}

function Hint({ active, payload }: { active?: boolean; payload?: readonly { payload?: Month }[] }) {
  const m = payload?.[0]?.payload
  if (!active || !m) return null
  const change = Math.round((m.tiles / m.before - 1) * 100)
  return (
    <div className="rounded-lg bg-pop px-3 py-2 text-[0.8125rem] shadow-pop">
      <p className="font-[560]">{m.month}{m.open && tr(' so far')}</p>
      <p>{tr('{tiles} tiles', { tiles: count(m.tiles) })}</p>
      <p className="text-ink-2">{tr('{Math}% {x} than {month} 2025', { Math: Math.abs(change), x: change < 0 ? tr('fewer') : tr('more'), month: m.month })}</p>
    </div>
  )
}

export function Shipped({ data }: { data: Month[] }) {
  const [{ dir }] = useSettings()
  const rtl = dir === 'rtl'
  return (
    <div className="h-60" dir="ltr">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: rtl ? 0 : 4, bottom: 0, left: rtl ? 4 : 0 }} accessibilityLayer title={tr('Tiles shipped each month in 2026, compared with 2025')}>
          <defs>
            <pattern id="open-month" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" fill="color-mix(in oklab, var(--chart-1) 14%, var(--panel))" />
              <rect width="1.75" height="5" fill="var(--chart-1)" />
            </pattern>
          </defs>
          <CartesianGrid vertical={false} syncWithTicks stroke="var(--line)" />
          <XAxis dataKey="month" reversed={rtl} tickLine={false} axisLine={{ stroke: 'var(--edge)' }} tick={{ fill: 'var(--ink-3)', fontSize: 12 }} interval="equidistantPreserveStart" minTickGap={6} />
          <YAxis orientation={rtl ? 'right' : 'left'} width={36} tickLine={false} axisLine={false} tick={{ fill: 'var(--ink-3)', fontSize: 12 }} ticks={[0, 20000, 40000, 60000]} domain={[0, 65000]} tickFormatter={(v: number) => (v ? `${v / 1000}k` : '0')} />
          <Tooltip content={<Hint />} cursor={{ fill: 'var(--fill)' }} isAnimationActive={false} />
          <Bar dataKey="tiles" maxBarSize={36} shape={Column} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** One hundred tiles, one for each percent of sales. */
export function Wall({ data, total }: { data: typeof Mix; total: number }) {
  const [focus, setFocus] = useState<string>()
  const cells = data.flatMap(({ tile, share }) => Array.from({ length: share }, (_, i) => ({ tile, i })))
  return (
    <>
      <div className="mx-auto grid max-w-sm grid-cols-10 overflow-hidden rounded-lg" aria-hidden>
        {cells.map(({ tile, i }, n) => (
          <span key={n} onPointerEnter={() => setFocus(tile)} onPointerLeave={() => setFocus(undefined)} className={cx('-m-[0.5px] block transition-opacity duration-150', focus && focus !== tile && 'opacity-20')}>
            <Tile id={tile} turn={tiles[tile].turns ? i % 2 : 0} className="block w-full" />
          </span>
        ))}
      </div>
      <ul className="mt-4 grid">
        {data.map(({ tile, share }) => (
          <li key={tile} onPointerEnter={() => setFocus(tile)} onPointerLeave={() => setFocus(undefined)} className={cx('-mx-2 flex h-9 items-center gap-3 rounded-lg px-2', focus === tile && 'bg-fill')}>
            <Tile id={tile} size={20} className="rounded-xs" />
            <span className="flex-1">{tiles[tile].name}</span>
            <span className="text-ink-2">{count((share * total) / 100)}</span>
            <span className="w-9 text-end font-[560]">{share}%</span>
          </li>
        ))}
      </ul>
    </>
  )
}
