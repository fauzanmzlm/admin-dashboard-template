import { DotsThreeIcon, PencilSimpleIcon, PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { customerPath, invoiceFor } from '@/demo/invoices'
import { type Order, orders } from '@/demo/data'
import { Pattern } from '@/demo/pattern'
import { change, type Product, products, type Size, sizeFacts, type SizeName } from '@/demo/products'
import { StatusMark } from '@/demo/status'
import { tiles } from '@/demo/tiles'
import { useAccess } from '@/lib/access'
import { cx } from '@/lib/cx'
import { shortDate } from '@/lib/dates'
import { count, day, money, price } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Badge } from '@/ui/badge'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Details } from '@/ui/details'
import { Dialog } from '@/ui/dialog'
import { Menu } from '@/ui/menu'
import { RadioPick } from '@/ui/radio'
import { Section } from '@/ui/section'
import { Stepper } from '@/ui/stepper'
import { TextLink } from '@/ui/text-link'
import { toast } from '@/ui/toast'
import { entriesFor, StockMark } from './parts'

const columns: Column<Order>[] = [
  { id: 'order', header: tr('Order'), width: 80, value: (o) => o.id, cell: (o) => <TextLink alone to={`/invoices/${invoiceFor(o.id)}`}>{o.id}</TextLink> },
  { id: 'customer', header: tr('Customer'), width: 200, value: (o) => o.customer, cell: (o) => <TextLink alone to={customerPath(o.customer)}>{o.customer}</TextLink> },
  { id: 'placed', header: tr('Placed'), width: 90, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: tr('Pieces'), width: 90, number: true, value: (o) => o.pieces },
  { id: 'total', header: tr('Total'), width: 100, number: true, value: (o) => o.total, cell: (o) => money(o.total) },
  { id: 'status', header: tr('Status'), width: 140, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
]

/** The first picture shows the tile at its real size against the others, and changes with the size. */
function Pictures({ product: p, size }: { product: Product; size: SizeName }) {
  const [at, setAt] = useState(0)
  const { across } = sizeFacts[size]
  const views = [
    ...p.photos.map((x) => ({ name: x.name, art: (big: boolean) => <img src={x.src} alt={big ? x.name : ''} className="size-full object-cover" /> })),
    { name: tr('As a floor'), art: (big: boolean) => <Pattern shape={p.shape} ground={p.ground} ink={p.ink} cols={big ? across : 4} rows={big ? across : 4} label={big ? tr('{name}, laid as a floor in {size}', { name: p.name, size }) : undefined} className="block size-full" /> },
    { name: tr('One tile'), art: (big: boolean) => <span className="grid size-full place-items-center bg-fill"><Pattern shape={p.shape} ground={p.ground} ink={p.ink} label={big ? tr('One {name} tile', { name: p.name }) : undefined} className="block size-[58%] rounded-[3%] ring-1 ring-line" /></span> },
  ]
  const shown = views[at] ?? views[0]
  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl ring-1 ring-line">{shown?.art(true)}</div>
      <div role="group" aria-label={tr('Pictures')} className="mt-3 flex flex-wrap gap-2.5">
        {views.map((v, i) => <button key={`${v.name}${i}`} type="button" aria-label={v.name} aria-pressed={v === shown} onClick={() => setAt(i)} className="size-16 overflow-hidden rounded-lg ring-1 ring-line hover:ring-edge aria-pressed:ring-2 aria-pressed:ring-act">{v.art(false)}</button>)}
      </div>
    </div>
  )
}

function AddStock({ product: p, size, close }: { product: Product; size: Size; close: () => void }) {
  const [name, setName] = useState(size.name)
  const [boxes, setBoxes] = useState(4)
  const { box } = sizeFacts[name]
  const now = p.sizes.find((s) => s.name === name)?.stock ?? 0
  const save = () => {
    const undo = change((all) => all.map((x) => (x.id === p.id ? { ...x, sizes: x.sizes.map((s) => (s.name === name ? { ...s, stock: s.stock + boxes * box } : s)) } : x)))
    close()
    toast(tr('{boxes} pieces added', { boxes: count(boxes * box) }), { detail: `${p.name}, ${name}`, undo })
  }
  return (
    <Dialog open onOpenChange={(o) => !o && close()} title={tr('Add stock')} intro={p.name} actions={<><Button look="secondary" onClick={close}>{tr('Cancel')}</Button><Button onClick={save}>{tr('Add {boxes} pieces', { boxes: count(boxes * box) })}</Button></>}>
      <div className="grid gap-5 pb-1">
        {p.sizes.length > 1 && <RadioPick label={tr('Size')} look="chips" value={name} onChange={setName} options={p.sizes.map((s) => ({ value: s.name, label: s.name }))} />}
        <Stepper label={tr('Boxes')} value={boxes} onChange={setBoxes} max={400} hint={tr('{box} in a box', { box })} />
        <p role="status" className="text-ink-2">{tr('{now} now, {now2} after.', { now: count(now), now2: count(now + boxes * box) })}</p>
      </div>
    </Dialog>
  )
}

export function ProductPage() {
  const { id = '' } = useParams()
  const go = useNavigate()
  const { can } = useAccess()
  const p = products.use().find((x) => x.id === id)
  const [picked, setPicked] = useState<SizeName>()
  const [adding, setAdding] = useState(false)
  if (!p) return <><h1>{tr('Product not found')}</h1><Empty title={tr('There is no tile at this address')} action={<LinkButton to="/products" look="secondary">{tr('See all products')}</LinkButton>}>{tr('It may have been deleted, or the link is wrong.')}</Empty></>
  // Changing it has its own button.
  const more = entriesFor(p, go, can, () => void go('/products')).slice(can('products', 'change') ? 1 : 0)
  const size = p.sizes.find((s) => s.name === picked) ?? p.sizes.find((s) => s.name === '14 cm') ?? p.sizes[0]
  return (
    <>
      <Breadcrumb items={[{ label: tr('Products'), to: '/products' }, { label: p.name }]} />
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Pictures key={p.id} product={p} size={size?.name ?? '14 cm'} />
        <div>
          <div className="flex items-start gap-3 max-sm:flex-wrap">
            <div className="me-auto min-w-0 max-sm:basis-full"><h1 className="[overflow-wrap:anywhere]">{p.name}</h1><p className="mt-1 max-w-prose text-ink-2">{p.about}</p></div>
            {can('products', 'change') && <LinkButton look="secondary" to={`/products/${p.id}/edit`}><PencilSimpleIcon aria-hidden />{tr('Change')}</LinkButton>}
            {more.length > 0 && <Menu align="end" trigger={<Button look="secondary" icon aria-label={tr('More actions')}><DotsThreeIcon weight="bold" /></Button>} entries={more} />}
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-2"><StockMark product={p} />{p.state !== 'On sale' && <Badge>{tr(p.state)}</Badge>}</p>
          <Section look="plain" className="mt-7" title={tr('Sizes and stock')} aside={size && can('products', 'change') && <Button look="secondary" size="small" onClick={() => setAdding(true)}><PlusIcon aria-hidden />{tr('Add stock')}</Button>}>
          <div role="region" aria-label={tr('Sizes and stock, scrolls sideways')} tabIndex={0} data-sheet="flush" className="relative overflow-x-auto -outline-offset-2">
            <table className="w-full min-w-100">
              <thead><tr className="border-b border-line text-[0.8125rem] text-ink-2 *:py-2 *:font-[450]"><th scope="col" className="text-start">{tr('Size')}</th><th scope="col" className="text-start">{tr('Code')}</th><th scope="col" className="text-end">{tr('Each')}</th><th scope="col" className="text-end">{tr('In stock')}</th></tr></thead>
              <tbody>
                {p.sizes.map((s) => (
                  <tr key={s.name} className="border-b border-line *:py-2.5">
                    <th scope="row" className="text-start"><button type="button" aria-pressed={s === size} onClick={() => setPicked(s.name)} className="flex items-center gap-2.5 rounded font-[560] hover:underline"><i aria-hidden className={cx('size-2.5 rounded-full ring-1 ring-ink ring-inset', s === size && 'bg-ink')} />{s.name}</button></th>
                    <td className="text-ink-2">{s.code}</td>
                    <td className="text-end">{price(s.price)}</td>
                    <td className="text-end">{count(s.stock)}{s.stock < s.low && <span className={cx('block text-[0.8125rem]', s.stock ? 'text-warn' : 'text-bad')}>{s.stock ? tr('under {low}', { low: s.low }) : tr('sold out')}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </Section>
          <div className="mt-7">
            <Details
              items={[
                { name: tr('Code'), value: size?.code, copy: size?.code },
                { name: tr('Good for'), value: p.places.join(', ') },
                { name: tr('Kiln'), value: tr('{heat} °C for {hours} hours', { heat: tiles[p.shape].heat, hours: String(tiles[p.shape].hours).replace('.5', '½').replace('.25', '¼') }) },
                { name: tr('Added'), value: shortDate(p.added) },
              ]}
            />
          </div>
        </div>
      </div>
      <Section look="plain" className="mt-12" title={tr('Orders for {name}', { name: tiles[p.shape].name })} fold="open" remember="product-orders">
        <DataTable label={tr('Orders')} rows={orders.filter((o) => o.tile === p.shape)} columns={columns} getId={(o) => o.id} sort={{ id: 'order', desc: true }} pageSize={6} empty={tr('Nobody has ordered this pattern yet.')} />
      </Section>
      {adding && size && <AddStock product={p} size={size} close={() => setAdding(false)} />}
    </>
  )
}
