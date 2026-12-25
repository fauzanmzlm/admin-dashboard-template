import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Change } from '@/ui/change'
import { Fetched } from '@/ui/fetched'
import { Sparkline } from '@/ui/sparkline'

export function FigureTrends() {
  return (
    <Fetched boxed path="/trends" what={tr('The weekly trends')} empty={tr('Trends appear after two weeks.')} className="min-h-32">
      {(trends) => (
        <dl className="grid gap-4 md:grid-cols-3">
          {trends.map((t) => {
            const now = t.weeks.at(-1) ?? 0
            return (
              <div key={t.name} className="rounded-xl bg-panel p-5 ring-1 ring-line">
                <dt className="text-ink-2">{tr('{name} this week', { name: t.name })}</dt>
                <dd className="mt-1 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5">
                  <span className="text-[1.75rem] leading-tight font-[520] tracking-[-0.022em]">{count(now)}</span>
                  <Sparkline values={t.weeks} />
                </dd>
                <dd className="mt-1"><Change now={now} before={t.weeks[0] ?? 0} good={t.good} than={tr('12 weeks ago')} /></dd>
              </div>
            )
          })}
        </dl>
      )}
    </Fetched>
  )
}
