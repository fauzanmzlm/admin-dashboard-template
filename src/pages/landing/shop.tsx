import { BasketIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Floor } from '@/demo/floor'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { count, price as ringgit } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Accordion } from '@/ui/accordion'
import { Button, LinkButton } from '@/ui/button'
import { Rolling } from '@/ui/figures'
import { Offcanvas } from '@/ui/offcanvas'
import { RadioPick } from '@/ui/radio'
import { Select } from '@/ui/select'
import { Slider } from '@/ui/slider'
import { Stepper } from '@/ui/stepper'
import { toast } from '@/ui/toast'
import { big, LandingFrame, wide } from './frame'

const PER_BOX = 25
/** 14 cm tiles, so about 51 to a square metre. */
const PER_METRE = 51
const FREE_FROM = 300
const DELIVERY = 18

type Shade = 'blue' | 'yellow' | 'green' | 'white'
const products: { id: TileId; shade: Shade; sold: number; good: string }[] = [
  { id: 'kinta', shade: 'blue', sold: 18, good: tr('Floors and walls, inside and out') },
  { id: 'telaga', shade: 'blue', sold: 14, good: tr('Floors with a lot of feet') },
  { id: 'sireh', shade: 'green', sold: 12, good: tr('Bathrooms and pools') },
  { id: 'kenanga', shade: 'yellow', sold: 9, good: tr('Kitchens and counters') },
  { id: 'senja', shade: 'yellow', sold: 6, good: tr('Fireplaces and warm rooms') },
  { id: 'plain', shade: 'white', sold: 4, good: tr('Rest between patterns') },
]
const boxPrice = (id: TileId) => tiles[id].price * PER_BOX
const boxes = (n: number) => (n === 1 ? tr('1 box') : tr('{n} boxes', { n: count(n) }))

type Basket = Partial<Record<TileId, number>>

function BasketPanel({ basket, change, open, setOpen }: { basket: Basket; change: (id: TileId, n: number) => void; open: boolean; setOpen: (open: boolean) => void }) {
  const lines = (Object.entries(basket) as [TileId, number][]).filter(([, n]) => n > 0)
  const total = lines.reduce((sum, [id, n]) => sum + n * boxPrice(id), 0)
  const number = lines.reduce((sum, [, n]) => sum + n, 0)
  const free = total >= FREE_FROM
  return (
    <Offcanvas
      title={tr('Your basket')}
      open={open}
      onOpenChange={setOpen}
      trigger={<Button look="secondary"><BasketIcon aria-hidden />{tr('Basket')}<Rolling value={number} className="min-w-[1ch]" /></Button>}
      actions={lines.length ? <LinkButton to="/widgets/payment" size="large" className="w-full">{tr('Pay')} <Rolling value={total + (free ? 0 : DELIVERY)} format={ringgit} /></LinkButton> : undefined}
    >
      {lines.length ? (
        <>
          <ul className="divide-y divide-line">
            {lines.map(([id, n]) => (
              <li key={id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-4 gap-y-3 py-4">
                <Tile id={id} size={64} className="row-span-2 rounded-lg" />
                <p><span className="font-[560]">{tiles[id].name}</span><br /><span className="text-ink-2">{tr('{n} tiles', { n: count(n * PER_BOX) })}</span></p>
                <p><Rolling value={n * boxPrice(id)} format={ringgit} /></p>
                <Stepper hideLabel label={tr('Boxes of {name}', { name: tiles[id].name })} value={n} max={400} onChange={(v) => change(id, v)} />
                <Button look="quiet" icon aria-label={tr('Take out {name}', { name: tiles[id].name })} onClick={() => { change(id, 0); toast(tr('{name} taken out', { name: tiles[id].name }), { undo: () => change(id, n) }) }}><TrashIcon /></Button>
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-[1fr_auto] gap-y-2 border-t border-line pt-4">
            <dt>{tr('Tiles')}</dt><dd><Rolling value={total} format={ringgit} /></dd>
            <dt>{tr('Delivery')}</dt><dd>{free ? tr('Free') : ringgit(DELIVERY)}</dd>
          </dl>
          {!free && <p className="mt-3 text-ink-2">{tr('Add {FREE_FROM} more for free delivery.', { FREE_FROM: ringgit(FREE_FROM - total) })}</p>}
        </>
      ) : (
        <p className="py-10 text-center text-ink-2">{tr('Nothing here yet. Work out how much you need, or add a box from the shelf.')}</p>
      )}
    </Offcanvas>
  )
}

/** Size a room and see it tiled. */
function RoomSizer({ add }: { add: (id: TileId, n: number) => void }) {
  const [tile, setTile] = useState<TileId>('telaga')
  const [width, setWidth] = useState(3)
  const [length, setLength] = useState(2)
  const area = width * length
  const need = Math.ceil(area * PER_METRE * 1.1)
  const n = Math.ceil(need / PER_BOX)
  // Zooms in on small rooms, so the tiles stay easy to see.
  const seen = Math.max(width, length / 0.72, 2.4) + 0.1
  const metres = (v: number) => `${v.toFixed(1)} m`
  return (
    <div className="grid overflow-hidden rounded-2xl ring-1 ring-line soft:bg-panel lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="grid place-items-center bg-side p-6 sm:p-10">
        <svg viewBox={`${130 - seen * 21.6} ${100 - seen * 15.5} ${seen * 43.2} ${seen * 31}`} role="img" aria-label={tr('{width} by {length}, laid with {name}', { width: metres(width), length: metres(length), name: tiles[tile].name })} className="w-full">
          <defs>
            <pattern id="room" width="14.4" height="14.4" patternUnits="userSpaceOnUse" x={130 - width * 21.6} y={100 - length * 21.6}>
              <rect width="14.4" height="14.4" fill={tiles[tile].ground} />
              {[0, 1, 2, 3].map((i) => {
                const [r, c] = [Math.floor(i / 2), i % 2]
                const turn = tile === 'sireh' ? (r + c) % 2 : tiles[tile].turns ? (r ? 3 - c : c) : 0
                return <g key={i} transform={`translate(${c * 7.2} ${r * 7.2}) scale(0.18) rotate(${turn * 90} 20 20)`}>{tiles[tile].art}</g>
              })}
            </pattern>
          </defs>
          <rect x={130 - width * 21.6} y={100 - length * 21.6} width={width * 43.2} height={length * 43.2} fill="url(#room)" stroke="var(--ink)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <h2 className="text-2xl font-[520] tracking-[-0.02em]">{tr('How much do you need?')}</h2>
        <Select label={tr('Tile')} value={tile} onChange={setTile} options={products.map((p) => ({ value: p.id, label: tiles[p.id].name, art: <Tile id={p.id} size={20} className="rounded-xs" /> }))} />
        <div className="grid gap-2">
          <Slider label={tr('Width')} value={width} onChange={setWidth} min={1} max={6} step={0.1} format={metres} />
          <Slider label={tr('Length')} value={length} onChange={setLength} min={1} max={4.6} step={0.1} format={metres} />
        </div>
        <div className="mt-auto">
          <p className="text-3xl font-[520] tracking-tight"><output>{boxes(n)}, {ringgit(n * boxPrice(tile))}</output></p>
          <p className="mt-1 text-ink-2">{tr('{need} tiles for {area} m², with 10% extra for cutting.', { need: count(need), area: area.toFixed(1) })}</p>
          <Button size="large" className="mt-5 w-full" onClick={() => add(tile, n)}>{tr('Add {n}', { n: boxes(n) })}</Button>
        </div>
      </div>
    </div>
  )
}

const questions = [
  { title: tr('When will my tiles arrive?'), body: tr('Boxes on the shelf leave within two workdays and take three to five days in Malaysia. We book a time with you for more than ten boxes.') },
  { title: tr('Will every tile look the same?'), body: tr('No. They are glazed by hand, so the colour moves a little from tile to tile. Mix tiles from different boxes as you lay them.') },
  { title: tr('Can I send some back?'), body: tr('Yes, full boxes within 60 days. Keep a few spare tiles for repairs later.') },
  { title: tr('Can they go outside?'), body: tr('All of them can take sun and heavy rain. For steps and wet floors, choose Telaga ring or Sireh leaf.') },
]

export function ShopLanding() {
  const [basket, setBasket] = useState<Basket>({})
  const [open, setOpen] = useState(false)
  const [shade, setShade] = useState<Shade | 'all'>('all')
  const [sort, setSort] = useState<'sold' | 'low' | 'high'>('sold')
  const change = (id: TileId, n: number) => setBasket((b) => ({ ...b, [id]: n }))
  const add = (id: TileId, n: number) => {
    const had = basket[id] ?? 0
    change(id, had + n)
    toast(tr('{n} of {name} added', { n: boxes(n), name: tiles[id].name }), { undo: () => change(id, had) })
  }
  const shown = products.filter((p) => shade === 'all' || p.shade === shade).sort((a, b) => (sort === 'sold' ? b.sold - a.sold : (tiles[a.id].price - tiles[b.id].price) * (sort === 'low' ? 1 : -1)))

  return (
    <LandingFrame page="shop" links={[{ id: 'tiles', label: tr('Tiles') }, { id: 'size', label: tr('How much you need') }, { id: 'questions', label: tr('Questions') }]} actions={<BasketPanel basket={basket} change={change} open={open} setOpen={setOpen} />}>
      <section id="tiles" className={cx(wide, 'scroll-mt-16 pt-8 pb-16 sm:pt-14')}>
        <h1 className="max-w-3xl text-[2.25rem] leading-[1.06] font-[520] tracking-[-0.035em] sm:text-6xl">{tr('Six tiles, thousands of floors')}</h1>
        <p className="mt-4 text-lg text-ink-2">{tr('Sold in boxes of {PER_BOX}. Delivery is free from {FREE_FROM}.', { PER_BOX, FREE_FROM: ringgit(FREE_FROM).replace('.00', '') })}</p>
        <div className="mt-10 mb-6 flex flex-wrap items-end justify-between gap-4">
          <RadioPick label={tr('Colour')} hideLabel look="chips" value={shade} onChange={setShade} options={[{ value: 'all', label: tr('All') }, { value: 'blue', label: tr('Blue') }, { value: 'yellow', label: tr('Yellow') }, { value: 'green', label: tr('Green') }, { value: 'white', label: tr('White') }]} />
          <Select hideLabel label={tr('Order')} className="w-48" value={sort} onChange={setSort} options={[{ value: 'sold', label: tr('Most bought') }, { value: 'low', label: tr('Lowest price') }, { value: 'high', label: tr('Highest price') }]} />
        </div>
        <ul className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map(({ id, good }) => (
            <li key={id} className="group">
              {/* A laid patch, and the single tile when you point at it. */}
              <div className="relative aspect-square overflow-hidden rounded-2xl">
                <Floor tile={id} cols={4} rows={4} className="absolute inset-0 size-full" />
                <Tile id={id} className="absolute inset-0 size-full opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg">{tiles[id].name}</h2>
                  <p className="text-ink-2">{good}</p>
                  <p className="mt-1">{tr('{id} a box, {price} each', { id: ringgit(boxPrice(id)), price: ringgit(tiles[id].price) })}</p>
                </div>
                <Button look="secondary" aria-label={tr('Add a box of {name}', { name: tiles[id].name })} onClick={() => add(id, 1)}>{tr('Add')}</Button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section id="size" className={cx(wide, 'scroll-mt-20 py-16')}><RoomSizer add={add} /></section>
      <section id="questions" className={cx(wide, 'grid scroll-mt-16 gap-8 py-16 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]')}>
        <h2 className={big}>{tr('Before you buy')}</h2>
        <Accordion items={questions} />
      </section>
    </LandingFrame>
  )
}
