import { useState } from 'react'
import world from '@/demo/maps/world.json'
import type { Country } from '@/demo/widgets'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Fetched } from '@/ui/fetched'
import { CountryMap } from '@/ui/map'
import { Panel } from '@/ui/panel'

const places: Record<string, { at: number[] } | undefined> = world.shapes

function Visitors({ countries }: { countries: Country[] }) {
  const [focus, setFocus] = useState<string>()
  const sorted = [...countries].sort((a, b) => b.visitors - a.visitors)
  const most = sorted[0]?.visitors ?? 1
  const total = sorted.reduce((sum, c) => sum + c.visitors, 0)
  return (
    <>
      <p className="-mt-2 text-ink-2">{tr('{total} people on the shop\'s site right now', { total: count(total) })}</p>
      <div className="my-4">
        <CountryMap map={world} label={tr('World map with a dot for each country, larger where there are more visitors')} onPoint={setFocus}>
          {sorted.map((c) => {
            const at = places[c.name]?.at
            return at && <circle key={c.name} cx={at[0]} cy={at[1]} r={4 + Math.sqrt(c.visitors / most) * 11} fill="var(--chart-1)" stroke="var(--panel)" strokeWidth={1.5} className={cx('pointer-events-none transition-opacity', focus && focus !== c.name ? 'opacity-25' : 'opacity-85')} />
          })}
        </CountryMap>
      </div>
      <table className="w-full">
        <caption className="sr-only">{tr('Visitors by country')}</caption>
        <thead className="text-[0.8125rem] text-ink-2">
          <tr>
            <th className="pb-1 text-start font-[450]">{tr('Country')}</th>
            <th className="pb-1 text-end font-[450]">{tr('Visitors')}</th>
            <th className="pb-1 text-end font-[450]">{tr('Share')}</th>
          </tr>
        </thead>
        <tbody>
          {sorted.slice(0, 5).map((c) => (
            <tr key={c.name} onPointerEnter={() => setFocus(c.name)} onPointerLeave={() => setFocus(undefined)} className="border-t border-line hover:bg-side">
              <td className="py-1.5">{tr(c.short ?? c.name)}</td>
              <td className="py-1.5 text-end">{count(c.visitors)}</td>
              <td className="py-1.5 text-end text-ink-2">{Math.round((c.visitors / total) * 100)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export function VisitorsMap() {
  return (
    <Panel title={tr('Visitors by country')} className="h-full">
      <Fetched path="/countries" what={tr('The visitor map')} empty={tr('Visitors show up here while they browse the shop.')} className="h-96">
        {(countries) => <Visitors countries={countries} />}
      </Fetched>
    </Panel>
  )
}
