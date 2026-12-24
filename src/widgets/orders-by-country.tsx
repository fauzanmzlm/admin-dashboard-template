import { useState } from 'react'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { Button, ButtonGroup } from '@/ui/button'
import { Fetched } from '@/ui/fetched'
import { Panel } from '@/ui/panel'

export function OrdersByCountry() {
  const [range, setRange] = useState<'month' | 'year'>('month')
  const [picked, setPicked] = useState<string>()
  return (
    <Panel
      title="Orders by country"
      className="flex h-full flex-col"
      aside={
        <ButtonGroup label="Time range">
          {([['month', 'December'], ['year', '2026']] as const).map(([value, name]) => (
            <Button key={value} look="secondary" size="small" aria-pressed={range === value} className="aria-pressed:bg-fill-strong" onClick={() => setRange(value)}>{name}</Button>
          ))}
        </ButtonGroup>
      }
    >
      <Fetched path="/countries" what="Orders by country" empty="Countries show up here after the first order." className="h-96">
        {(countries) => {
          const sorted = [...countries].sort((a, b) => b[range] - a[range])
          const most = sorted[0]?.[range] ?? 1
          return (
            <ul className="-mx-2 grid flex-1">
              {sorted.map((c) => (
                <li key={c.name} className="grid">
                  <button type="button" aria-pressed={picked === c.name} onClick={() => setPicked(picked === c.name ? undefined : c.name)} className="grid w-full grid-cols-[7.5rem_minmax(0,1fr)_2.25rem] items-center gap-3 rounded-lg px-2 py-2 text-start hover:bg-side">
                    <span className={cx('truncate', picked === c.name && 'font-[560]')}>{c.short ?? c.name}</span>
                    <span aria-hidden className={cx('h-4 rounded-e-sm transition-[width,background-color] duration-200', picked && picked !== c.name ? 'bg-fill-strong' : 'bg-chart-1')} style={{ width: `${(c[range] / most) * 100}%` }} />
                    <span className="text-end font-[560]">{count(c[range])}</span>
                  </button>
                </li>
              ))}
            </ul>
          )
        }}
      </Fetched>
    </Panel>
  )
}
