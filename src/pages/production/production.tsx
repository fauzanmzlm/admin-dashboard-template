import { lazy, Suspense, useEffect, useState } from 'react'
import { StatusMark } from '@/demo/status'
import { type Firing, now } from '@/demo/data'
import { Tile, tiles } from '@/demo/tiles'
import { useData } from '@/lib/api'
import { count, money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Failed, Panel, Waiting } from '@/ui/panel'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'
import { FigureCards } from '@/widgets/figure-cards'
import { BookFiring } from './book'
import { Kilns } from './kilns'
import { headline, nextGap } from './schedule'
import { Wall } from './wall'

const Shipped = lazy(async () => ({ default: (await import('./charts')).Shipped }))

export function Production() {
  const kilnData = useData('/firings')
  const shipped = useData('/shipped')
  const mix = useData('/mix')
  const orders = useData('/orders')

  const [firings, setFirings] = useState<Firing[]>()
  useEffect(() => setFirings(kilnData.data), [kilnData.data])

  const add = (f: Firing) => {
    const remove = () => setFirings((list) => list?.filter((x) => x.id !== f.id))
    setFirings((list) => [...(list ?? []), f])
    toast(tr('{name} scheduled in kiln {kiln}', { name: tiles[f.tile].name, kiln: f.kiln }), { undo: remove })
  }
  const cancel = (f: Firing) => {
    setFirings((list) => list?.filter((x) => x.id !== f.id))
    toast(tr('{name} firing cancelled', { name: tiles[f.tile].name }), { undo: () => setFirings((list) => [...(list ?? []), f]) })
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{firings ? headline(firings, now) : tr('Kilns')}</h1>
          <p className="mt-1 min-h-5 text-ink-2">{firings && nextGap(firings, now)}</p>
        </div>
        <BookFiring firings={firings ?? []} add={add} disabled={!firings} />
      </div>

      <FigureCards className="mb-7" />

      {kilnData.failed ? <Failed what={tr('The kiln schedule')} retry={kilnData.reload} /> : firings ? <Kilns firings={firings} cancel={cancel} /> : <Waiting what={tr('kiln schedule')} className="h-58" />}

      <div className="mt-8 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="grid min-w-0 gap-5">
          <Panel
            title={tr('Tiles shipped this year')}
            aside={
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem] text-ink-2">
                <span className="flex items-center gap-1.5"><i className="size-3 rounded-[3px] bg-chart-1" />2026</span>
                <span className="flex items-center gap-1.5"><i className="h-[3px] w-3 rounded-full bg-chart-2" />2025</span>
                <span className="flex items-center gap-1.5"><i className="size-3 rounded-[3px] bg-[repeating-linear-gradient(135deg,var(--chart-1)_0_1.5px,transparent_1.5px_4px)]" />{tr('December so far')}</span>
              </div>
            }
          >
            {shipped.failed ? <Failed what={tr('Shipments')} retry={shipped.reload} /> : !shipped.data ? <Waiting what={tr('shipments')} className="h-60" /> : shipped.data.length ? <Suspense fallback={<Waiting what={tr('shipments')} className="h-60" />}><Shipped data={shipped.data} /></Suspense> : <p className="py-16 text-center text-ink-2">{tr('Nothing shipped yet. The first delivery will show up here.')}</p>}
          </Panel>

          <Panel title={tr('Latest orders')} aside={<TextLink alone to="/orders">{tr('See all orders')}</TextLink>}>
            {orders.failed ? (
              <Failed what={tr('Orders')} retry={orders.reload} />
            ) : !orders.data ? (
              <Waiting what={tr('orders')} className="h-56" />
            ) : orders.data.length ? (
              <ul className="-mb-2 divide-y divide-line border-t border-line">
                {orders.data.filter((o) => ['48213', '48212', '48209', '48207'].includes(o.id)).map((o) => (
                  <li key={o.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 py-2.5 sm:grid-cols-[auto_minmax(0,1fr)_6rem_5rem_8rem]">
                    <Tile id={o.tile} size={32} className="rounded-[5px]" />
                    <div className="min-w-0">
                      <p className="truncate font-[560]">{o.customer}</p>
                      <p className="truncate text-[0.8125rem] text-ink-2">{tr('{name}, order {id}', { name: tiles[o.tile].name, id: o.id })}</p>
                    </div>
                    <span className="hidden text-end sm:block"><bdi>{tr('{pieces} pcs', { pieces: count(o.pieces) })}</bdi></span>
                    <span className="hidden text-end sm:block">{money(o.total)}</span>
                    <span className="justify-self-end"><StatusMark status={o.status} /></span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-12 text-center text-ink-2">{tr('No orders yet.')}</p>
            )}
          </Panel>
        </div>

        <Panel title={tr('What\'s selling')} aside={<span className="text-[0.8125rem] text-ink-2">{tr('December')}</span>}>
          {mix.failed ? <Failed what={tr('Sales')} retry={mix.reload} /> : !mix.data ? <Waiting what={tr('sales')} className="h-120" /> : mix.data.length ? <Wall data={mix.data} total={61000} /> : <p className="py-16 text-center text-ink-2">{tr('No sales in December yet.')}</p>}
        </Panel>
      </div>
    </>
  )
}
