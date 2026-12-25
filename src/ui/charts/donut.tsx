import { useState } from 'react'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { ChartFrame, palette } from './frame'

type Part = { name: string; value: number; colour?: string }

/** A ring with the total in the middle, or a whole pie. Point at a part to read it. */
export function Donut({ label, parts, middle, format = count, whole, tools }: { label: string; parts: Part[]; /** What the total is called. */ middle?: string; format?: (n: number) => string; /** Fills the middle, for a pie. */ whole?: boolean; tools?: boolean }) {
  const [focus, setFocus] = useState<string>()
  const total = parts.reduce((sum, p) => sum + p.value, 0)
  const shown = parts.find((p) => p.name === focus)
  const percent = (p: Part) => `${Math.round((p.value / total) * 100)}%`
  // Where one part ends and the next begins, from 0 to 1.
  const edges = parts.length > 1 ? parts.map((_, i) => parts.slice(0, i).reduce((sum, p) => sum + p.value, 0) / total) : []
  let start = 0
  return (
    <ChartFrame label={label} tools={tools} numbers={{ head: [tr('Part'), tr('Value'), tr('Share')], rows: parts.map((p) => [p.name, format(p.value), percent(p)]) }}>
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
        <div className="relative grid size-52 shrink-0 place-items-center">
          <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -rotate-90" fill="none" strokeWidth={whole ? 49 : 13}>
            {parts.map((p, i) => {
              const share = (p.value / total) * 100
              const from = start
              start += share
              return <circle key={p.name} cx="50" cy="50" r={whole ? 24.5 : 43} pathLength="100" stroke={p.colour ?? palette[i]} strokeDasharray={`${Math.max(0.3, share - (whole ? 0 : 0.8))} 100`} strokeDashoffset={-from} onPointerEnter={() => setFocus(p.name)} onPointerLeave={() => setFocus(undefined)} className={cx('transition-opacity', focus && focus !== p.name && 'opacity-25')} />
            })}
          </svg>
          {whole ? <svg viewBox="0 0 100 100" aria-hidden className="pointer-events-none absolute inset-0" stroke="var(--panel)" strokeWidth="1.2">{edges.map((e) => <path key={e} d={`M50 50L${50 + 50 * Math.sin(e * 2 * Math.PI)} ${50 - 50 * Math.cos(e * 2 * Math.PI)}`} />)}</svg> : <p className="pointer-events-none max-w-32 text-center">
            <span className="block truncate text-[0.8125rem] text-ink-2">{shown?.name ?? middle}</span>
            <span className="block text-2xl font-[520] tracking-tight">{format(shown?.value ?? total)}</span>
          </p>}
        </div>
        <ul className="min-w-52">
          {parts.map((p, i) => (
            <li key={p.name} onPointerEnter={() => setFocus(p.name)} onPointerLeave={() => setFocus(undefined)} className={cx('flex h-9 items-center gap-3 rounded-lg px-2', focus === p.name && 'bg-fill')}>
              <i aria-hidden className="size-2.5 rounded-xs" style={{ background: p.colour ?? palette[i] }} />
              <span className="flex-1">{p.name}</span>
              {whole && <span className="ps-4 text-ink-2">{format(p.value)}</span>}
              <span className="font-[560]">{percent(p)}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartFrame>
  )
}
