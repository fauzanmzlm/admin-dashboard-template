import { amount } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Change } from '@/ui/change'
import { Fetched } from '@/ui/fetched'
import { TextLink } from '@/ui/text-link'

export function FigureLinks() {
  return (
    <Fetched boxed path="/figures" what={tr('This month\'s figures')} empty={tr('Figures appear after the first sale.')} className="min-h-36">
      {(figures) => (
        <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {figures.map((f) => (
            <div key={f.name} className="flex flex-col rounded-xl bg-panel p-5 ring-1 ring-line">
              <dt className="text-ink-2">{f.name}</dt>
              <dd className="mt-1 text-[1.75rem] leading-tight font-[520] tracking-[-0.022em]">{amount(f.value, f.unit)}</dd>
              <dd className="mt-1"><Change now={f.value} before={f.before} unit={f.unit} good={f.good} than={tr('November')} /></dd>
              {f.to && <dd className="mt-4"><TextLink to={f.to}>{f.link}</TextLink></dd>}
            </div>
          ))}
        </dl>
      )}
    </Fetched>
  )
}
