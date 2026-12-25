import { Tile } from '@/demo/tiles'
import { count, day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Fetched } from '@/ui/fetched'

export function ProjectProgress() {
  return (
    <Fetched boxed path="/projects" what={tr('Project progress')} empty={tr('Large orders show up here.')} className="min-h-44">
      {(projects) => (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => {
            const parts = [
              { name: tr('Done'), count: p.done, colour: 'var(--act)' },
              { name: tr('In the kiln'), count: p.firing, colour: 'var(--chart-2)' },
              { name: tr('Waiting'), count: p.waiting, colour: 'var(--fill-strong)' },
            ]
            return (
              <section key={p.name} aria-label={p.name} className="rounded-xl bg-panel p-5 ring-1 ring-line">
                <div className="flex items-center gap-3">
                  <Tile id={p.tile} size={40} className="rounded-lg" />
                  <div>
                    <h2>{p.name}</h2>
                    <p className="text-ink-2">{tr('Due {due}', { due: day(p.due) })}</p>
                  </div>
                </div>
                <div aria-hidden className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full">
                  {parts.filter((x) => x.count).map((x) => <i key={x.name} style={{ flexGrow: x.count, background: x.colour }} />)}
                </div>
                <dl className="mt-3 flex justify-between gap-3">
                  {parts.map((x) => (
                    <div key={x.name}>
                      <dt className="flex items-center gap-1.5 text-[0.8125rem] text-ink-2">
                        <i aria-hidden className="size-2 rounded-full ring-1 ring-ink/15 ring-inset" style={{ background: x.colour }} />
                        {x.name}
                      </dt>
                      <dd className="font-[560]">{count(x.count)}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )
          })}
        </div>
      )}
    </Fetched>
  )
}
