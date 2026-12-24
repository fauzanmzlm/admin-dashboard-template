import { amount } from '@/lib/format'
import { Change } from '@/ui/change'
import { Fetched } from '@/ui/fetched'

export function FigureStrip() {
  return (
    <Fetched boxed path="/workshop" what="The workshop's figures" empty="Figures appear after the first firing." className="min-h-28">
      {(figures) => (
        <div className="overflow-hidden rounded-xl bg-panel ring-1 ring-line">
          {/* Each cell draws its own top and start line. The first ones fall outside the box. */}
          <dl className="-ms-px -mt-px grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
            {figures.map((f) => (
              <div key={f.name} className="border-s border-t border-line px-5 py-4 max-xl:last:col-span-2">
                <dt className="text-ink-2">{f.name}</dt>
                <dd className="mt-0.5 text-xl font-[540] tracking-tight">{amount(f.value, f.unit)}</dd>
                <dd className="mt-0.5"><Change now={f.value} before={f.before} unit={f.unit} good={f.good} than="November" /></dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </Fetched>
  )
}
