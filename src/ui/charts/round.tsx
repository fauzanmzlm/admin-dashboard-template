import { useState } from 'react'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { ChartFrame, palette } from './frame'
import { useParts } from './plot'

type Goal = { name: string; value: number; goal: number; format?: (n: number) => string; colour?: string }

/** A few goals as rings, the first on the outside. Each ring is full when its goal is reached. */
export function RadialBars({ label, goals, tools }: { label: string; goals: Goal[]; tools?: boolean }) {
  const [on, setOn] = useState<string>()
  const thick = Math.min(11, 38 / goals.length - 2)
  const share = (g: Goal) => Math.round((g.value / g.goal) * 100)
  const write = (g: Goal, n: number) => (g.format ?? count)(n)
  return (
    <ChartFrame label={label} tools={tools} numbers={{ head: [tr('Goal'), tr('So far'), tr('Aim'), tr('Share')], rows: goals.map((g) => [g.name, write(g, g.value), write(g, g.goal), `${share(g)}%`]) }}>
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
        <svg viewBox="0 0 100 100" aria-hidden fill="none" strokeWidth={thick} strokeLinecap="round" className="size-52 shrink-0 -rotate-90 rtl:-scale-y-100">
          {goals.map((g, i) => {
            const r = 49 - thick / 2 - i * (thick + 2.5)
            return (
              <g key={g.name} onPointerEnter={() => setOn(g.name)} onPointerLeave={() => setOn(undefined)} className={cx('transition-opacity', on && on !== g.name && 'opacity-25')}>
                <circle cx="50" cy="50" r={r} stroke="var(--fill)" />
                <circle cx="50" cy="50" r={r} stroke={g.colour ?? palette[i % palette.length]} pathLength="100" strokeDasharray={`${Math.min(100, Math.max(0.1, share(g)))} 200`} />
              </g>
            )
          })}
        </svg>
        <ul className="min-w-60">
          {goals.map((g, i) => (
            <li key={g.name} onPointerEnter={() => setOn(g.name)} onPointerLeave={() => setOn(undefined)} className={cx('flex items-center gap-3 rounded-lg px-2 py-1.5', on === g.name && 'bg-fill')}>
              <i aria-hidden className="size-2.5 rounded-xs" style={{ background: g.colour ?? palette[i % palette.length] }} />
              <span className="flex-1"><span className="block">{g.name}</span><span className="block text-[0.8125rem] text-ink-2">{tr('{n} of {total}', { n: write(g, g.value), total: write(g, g.goal) })}</span></span>
              <span className="font-[560]">{share(g)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartFrame>
  )
}

type Slice = { name: string; value: number; colour?: string }

/** Slices as wide as each other. A bigger value fills a bigger slice, so its area is honest. */
export function PolarArea({ label, parts, format = count, tools }: { label: string; parts: Slice[]; format?: (n: number) => string; tools?: boolean }) {
  const { at, setAt, keys } = useParts(parts.length)
  const most = Math.max(...parts.map((p) => p.value))
  const step = (Math.PI * 2) / parts.length
  const spot = (r: number, a: number) => `${(100 + r * Math.sin(a)).toFixed(2)} ${(100 - r * Math.cos(a)).toFixed(2)}`
  const shown = at === undefined ? undefined : parts[at]
  return (
    <ChartFrame label={label} tools={tools} headed numbers={{ head: [tr('Part'), tr('Value')], rows: parts.map((p) => [p.name, format(p.value)]) }}>
      <p data-no-picture aria-live="polite" className="min-h-6 pe-10 text-ink-2">{shown ? `${shown.name}: ${format(shown.value)}` : tr('Point at a slice to read it.')}</p>
      <div role="application" aria-label={label} {...keys} onPointerLeave={() => setAt(undefined)} className="mx-auto mt-2 w-full max-w-96 rounded-xl">
        <svg aria-hidden viewBox="-25 0 250 200" className="block w-full">
          {[0.25, 0.5, 0.75, 1].map((s) => <circle key={s} cx="100" cy="100" r={82 * Math.sqrt(s)} fill="none" stroke="var(--line)" strokeWidth={0.8} />)}
          {parts.map((p, i) => {
            const r = 82 * Math.sqrt(p.value / most)
            const [a, b] = [i * step, (i + 1) * step]
            const middle = (a + b) / 2
            return (
              <g key={p.name} onPointerEnter={() => setAt(i)}>
                <path d={`M100 100L${spot(82, a)}A82 82 0 ${step > Math.PI ? 1 : 0} 1 ${spot(82, b)}Z`} fill="var(--fill)" fillOpacity={at === i ? 1 : 0} />
                <path d={`M100 100L${spot(r, a)}A${r} ${r} 0 ${step > Math.PI ? 1 : 0} 1 ${spot(r, b)}Z`} fill={p.colour ?? palette[0]} fillOpacity={at === undefined || at === i ? 0.85 : 0.35} stroke="var(--panel)" strokeWidth={1.5} />
                <text x={100 + 88 * Math.sin(middle)} y={100 - 91 * Math.cos(middle)} dy="0.35em" textAnchor={Math.abs(Math.sin(middle)) < 0.3 ? 'middle' : Math.sin(middle) > 0 ? 'start' : 'end'} fontSize={8} fill={at === i ? 'var(--ink)' : 'var(--ink-2)'}>{p.name}</text>
              </g>
            )
          })}
        </svg>
      </div>
    </ChartFrame>
  )
}
