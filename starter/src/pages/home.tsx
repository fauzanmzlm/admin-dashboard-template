import { tr } from '@/lib/i18n'
import { useData } from '@/lib/api'
import { count } from '@/lib/format'
import { Avatar } from '@/ui/avatar'
import { Change } from '@/ui/change'
import { AxisChart } from '@/ui/charts/axes'
import { Fetched } from '@/ui/fetched'
import { Failed, Panel, Waiting } from '@/ui/panel'
import { TextLink } from '@/ui/text-link'

function Newest() {
  const { data, failed, reload } = useData('/people')
  if (failed) return <Failed what={tr('The people list')} retry={reload} />
  if (!data) return <Waiting what={tr('the people list')} className="h-56" />
  if (!data.length) return <p className="text-ink-2">{tr('Nobody has joined yet.')}</p>
  return (
    <ul className="grid gap-4">
      {[...data].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 5).map((p) => (
        <li key={p.id} className="flex items-center gap-3">
          <Avatar name={p.name} decorative />
          <div className="min-w-0"><p className="truncate font-[560]">{p.name}</p><p className="truncate text-[0.8125rem] text-ink-2">{p.team}</p></div>
        </li>
      ))}
    </ul>
  )
}

export function Home() {
  return (
    <>
      <h1>{tr('Home')}</h1>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Fetched boxed path="/figures" what={tr('The figures')} empty={tr('Figures appear after your first visitor.')} className="min-h-28 xl:col-span-2">
          {(figures) => (
            <dl className="grid divide-line overflow-hidden rounded-xl bg-panel ring-1 ring-line max-sm:divide-y sm:grid-cols-3 sm:divide-x xl:col-span-2 rtl:divide-x-reverse">
              {figures.map((f) => (
                <div key={f.name} className="px-5 py-4">
                  <dt className="text-ink-2">{tr(f.name)}</dt>
                  <dd className="mt-0.5 text-xl font-[540] tracking-tight">{count(f.value)}</dd>
                  <dd className="mt-0.5"><Change now={f.value} before={f.before} good={f.good ?? 'up'} than={tr('November')} /></dd>
                </div>
              ))}
            </dl>
          )}
        </Fetched>
        <Panel title={tr('Sign-ups each month')}>
          <Fetched path="/sign-ups" what={tr('The chart')} empty={tr('The chart appears after your first sign-up.')} className="h-72">
            {(rows) => <AxisChart label={tr('Sign-ups each month')} data={rows} x="month" bars={[{ key: 'now', name: tr('Sign-ups') }]} />}
          </Fetched>
        </Panel>
        <Panel title={tr('Newest people')} aside={<TextLink alone to="/people">{tr('See all')}</TextLink>}><Newest /></Panel>
      </div>
    </>
  )
}
