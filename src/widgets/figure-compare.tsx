import { amount } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Fetched } from '@/ui/fetched'

function Bar({ name, value, most, unit, now }: { name: string; value: number; most: number; unit?: 'money' | 'percent'; now?: boolean }) {
  return (
    <div className="grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-3">
      <dt className="text-[0.8125rem] text-ink-2">{name}</dt>
      <dd aria-hidden className="h-2 rounded-full" style={{ width: `${(value / most) * 100}%`, background: now ? 'var(--chart-1)' : 'var(--edge)' }} />
      <dd className={now ? 'font-[560]' : 'text-ink-2'}>{amount(value, unit)}</dd>
    </div>
  )
}

export function FigureCompare() {
  return (
    <Fetched boxed path="/figures" what={tr('The comparison')} empty={tr('You need two months of sales to compare.')} className="min-h-32">
      {(figures) => (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {figures.slice(0, 3).map((f) => {
            const most = Math.max(f.value, f.before)
            return (
              <section key={f.name} aria-label={tr('{name}, two months', { name: f.name })} className="rounded-xl bg-panel p-5 ring-1 ring-line">
                <h2>{f.name}</h2>
                <dl className="mt-3 grid gap-2">
                  <Bar now name={tr('December')} value={f.value} most={most} unit={f.unit} />
                  <Bar name={tr('November')} value={f.before} most={most} unit={f.unit} />
                </dl>
              </section>
            )
          })}
        </div>
      )}
    </Fetched>
  )
}
