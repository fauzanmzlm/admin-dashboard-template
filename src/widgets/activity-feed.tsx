import { FireIcon, PackageIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { Tile } from '@/demo/tiles'
import type { Happening } from '@/demo/widgets'
import { tr } from '@/lib/i18n'
import { Avatar } from '@/ui/avatar'
import { Fetched } from '@/ui/fetched'
import { Panel } from '@/ui/panel'

const icons = {
  order: <PackageIcon weight="fill" />,
  fire: <FireIcon weight="fill" className="text-chart-4" />,
  problem: <WarningCircleIcon weight="fill" className="text-bad" />,
  person: null,
}

function Mark({ item }: { item: Happening }) {
  if (item.who) return <Avatar name={item.who} decorative />
  return <span aria-hidden className="grid size-9 place-items-center rounded-full bg-fill">{icons[item.kind]}</span>
}

export function ActivityFeed() {
  return (
    <Panel title={tr('Recent activity')} className="h-full">
      <Fetched path="/happenings" what={tr('Recent activity')} empty={tr('Orders, firings and payments show up here.')} className="h-80">
        {(items) => (
          <ol>
            {items.map((item) => (
              <li key={item.id} className="group flex gap-3">
                <div className="flex flex-col items-center gap-1.5">
                  <Mark item={item} />
                  <i aria-hidden className="mb-1.5 w-px flex-1 bg-line group-last:hidden" />
                </div>
                <div className="min-w-0 flex-1 pb-5 group-last:pb-0">
                  <p className="font-[560]">{item.title}</p>
                  <p className="text-ink-2">{item.words}</p>
                  {item.art && <div aria-hidden className="my-2 flex gap-2">{item.art.map((id) => <Tile key={id} id={id} size={52} className="rounded-lg" />)}</div>}
                  <p className="text-[0.8125rem] text-ink-3">{item.when}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Fetched>
    </Panel>
  )
}
