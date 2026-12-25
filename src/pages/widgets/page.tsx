import { CodeIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type Params, useLoaderData } from 'react-router'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { CopyCode } from '@/ui/copy-code'
import { Offcanvas } from '@/ui/offcanvas'
import { NotFound } from '../more/plain-pages'
import { type Widget, widgetPages } from './list'

const pages: Record<string, (() => Promise<{ widgets: Widget[] }>) | undefined> = {
  numbers: () => import('./numbers'),
  activity: () => import('./activity'),
  charts: () => import('./charts'),
  shop: () => import('./shop'),
  payment: () => import('./payment'),
}
const sources = import.meta.glob<string>('/src/widgets/*.tsx', { query: '?raw', import: 'default' })

export async function loader({ params }: { params: Params }) {
  const page = widgetPages.find((p) => p.slug === params.slug)
  const found = await pages[params.slug ?? '']?.()
  return page && found ? { page, widgets: found.widgets } : null
}

const spans = { 12: 'lg:col-span-12', 8: 'lg:col-span-8', 7: 'lg:col-span-7', 6: 'lg:col-span-6', 5: 'lg:col-span-5', 4: 'lg:col-span-4' }

function Block({ widget: { Show, file, name, note, span } }: { widget: Widget }) {
  const [code, setCode] = useState('')
  const load = async () => setCode((await sources[`/src/widgets/${file}.tsx`]?.()) ?? '')
  return (
    <div className={cx('row-span-2 grid min-w-0 grid-rows-subgrid gap-0', spans[span])}>
      <div className="min-w-0"><Show /></div>
      <div className="mt-2 mb-7 flex items-start justify-between gap-3">
        <p className="py-1.5 text-[0.8125rem] text-ink-2">{note}</p>
        <Offcanvas
          wide
          title={name}
          intro={`src/widgets/${file}.tsx`}
          onOpenChange={(open) => open && void load()}
          trigger={<Button look="quiet" size="small" aria-label={tr('Code for {name}', { name })}><CodeIcon aria-hidden /> {tr('Code')}</Button>}
          actions={<CopyCode code={code} name={name} />}
        >
          <pre tabIndex={0} role="region" aria-label={tr('Code for {name}', { name })} dir="ltr" className="overflow-x-auto rounded-lg bg-side p-4 font-mono text-[0.8125rem] leading-relaxed -outline-offset-2">{code}</pre>
        </Offcanvas>
      </div>
    </div>
  )
}

export function WidgetsPage() {
  const loaded = useLoaderData() as Awaited<ReturnType<typeof loader>>
  if (!loaded) return <NotFound />
  return (
    <>
      <h1>{loaded.page.name}</h1>
      <p className="mt-1.5 max-w-prose text-ink-2">{loaded.page.intro}</p>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-x-5 lg:grid-cols-12">
        {loaded.widgets.map((w) => <Block key={w.file} widget={w} />)}
      </div>
    </>
  )
}
