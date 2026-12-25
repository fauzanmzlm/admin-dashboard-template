import { useState } from 'react'
import asia from '@/demo/maps/asia.json'
import europe from '@/demo/maps/europe.json'
import type { Region } from '@/demo/widgets'
import { cx } from '@/lib/cx'
import { money } from '@/lib/format'
import { here, tr } from '@/lib/i18n'
import { Fetched } from '@/ui/fetched'
import { CountryMap } from '@/ui/map'
import { Panel } from '@/ui/panel'

function Regions({ regions }: { regions: Region[] }) {
  const [focus, setFocus] = useState<string>()
  const most = Math.max(...regions.map((r) => r.sales))
  const total = regions.reduce((sum, r) => sum + r.sales, 0)
  const find = (country?: string) => regions.find((r) => country && r.countries.includes(country))
  const shade = (r: Region) => `color-mix(in oklab, var(--chart-1) ${Math.round(18 + (r.sales / most) * 82)}%, var(--panel))`
  return (
    <div className="grid items-center gap-6 sm:grid-cols-2">
      <CountryMap
        map={here.country === 'MY' ? asia : europe}
        label={here.country === 'MY' ? tr('Map of Southeast Asia, darker where sales are higher') : tr('Map of Europe, darker where sales are higher')}
        onPoint={(country) => setFocus(find(country)?.name)}
        colour={(country) => {
          const region = find(country)
          return region && (!focus || focus === region.name) ? shade(region) : undefined
        }}
      />
      <ul className="grid gap-1">
        {regions.map((r) => (
          <li key={r.name} onPointerEnter={() => setFocus(r.name)} onPointerLeave={() => setFocus(undefined)} className={cx('-mx-2 rounded-lg px-2 py-2', focus === r.name && 'bg-fill')}>
            <div className="flex justify-between gap-3">
              <span className="font-[560]">{r.name}</span>
              <span>{money(r.sales)}</span>
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-[0.8125rem] text-ink-2">
              <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-fill-strong"><i className="block h-full rounded-full" style={{ width: `${(r.sales / total) * 100}%`, background: 'var(--chart-1)' }} /></span>
              <span className="w-8 text-end">{Math.round((r.sales / total) * 100)}%</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function RegionsMap() {
  return (
    <Panel title={tr('Sales by region')} className="h-full">
      <Fetched path="/regions" what={tr('The region map')} empty={tr('Regions show up here after the first sale.')} className="h-96">
        {(regions) => <Regions regions={regions} />}
      </Fetched>
    </Panel>
  )
}
