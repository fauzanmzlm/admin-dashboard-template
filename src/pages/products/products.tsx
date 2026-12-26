import { DotsThreeIcon, ListIcon, MagnifyingGlassIcon, PencilSimpleIcon, PlusIcon, SquaresFourIcon, TrashIcon } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { cheapest, type Level, levelOf, levels, type Product, products, type State, states, stockOf } from '@/demo/products'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { useAccess } from '@/lib/access'
import { count, price } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { byRules } from '@/lib/paint'
import { createStore } from '@/lib/store'
import { Badge } from '@/ui/badge'
import { Empty } from '@/ui/bits'
import { Button, ButtonGroup, LinkButton } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { SelectCell } from '@/ui/edit-cell'
import { TextField } from '@/ui/field'
import { Menu } from '@/ui/menu'
import { Select } from '@/ui/select'
import { RowActions } from '@/ui/table-box'
import { TextLink } from '@/ui/text-link'
import { bin, entriesFor, Picture, remove, setState, StockMark } from './parts'

type Order = 'new' | 'name' | 'price' | 'stock'
const start = { view: 'grid' as 'grid' | 'list', words: '', shape: 'any' as TileId | 'any', level: 'any' as Level | 'any', state: 'any' as State | 'any', order: 'name' as Order }
/** Kept while someone opens a product and comes back. */
const look = createStore(start)
const sorts: Record<Order, (a: Product, b: Product) => number> = {
  new: (a, b) => b.added.localeCompare(a.added), name: (a, b) => a.name.localeCompare(b.name), price: (a, b) => cheapest(a) - cheapest(b), stock: (a, b) => stockOf(a) - stockOf(b),
}
const from = (p: Product) => (p.sizes.length > 1 ? tr('from {p}', { p: price(cheapest(p)) }) : price(cheapest(p)))

function ShopCell({ product: p }: { product: Product }) {
  const { can } = useAccess()
  return can('products', 'change') ? <SelectCell name={tr('Shop, {name}', { name: p.name })} value={p.state} options={states} onChange={(state) => setState([p], state)} /> : p.state
}

const columns: Column<Product>[] = [
  {
    id: 'name', header: tr('Product'), width: 260, always: true, value: (p) => p.name,
    cell: (p) => <span className="flex items-center gap-3"><Picture product={p} across={1} className="size-9 shrink-0 rounded-md ring-1 ring-line" /><TextLink alone to={`/products/${p.id}`} className="truncate">{p.name}</TextLink></span>,
  },
  { id: 'sizes', header: tr('Sizes'), width: 130, value: (p) => p.sizes.map((s) => s.name.slice(0, 2)).join(', '), cell: (p) => `${p.sizes.map((s) => s.name.slice(0, 2)).join(', ')} cm` },
  { id: 'codes', header: tr('Codes'), width: 240, value: (p) => p.sizes.map((s) => s.code).join(' '), hidden: true },
  { id: 'price', header: tr('Price'), width: 110, number: true, value: cheapest, cell: from },
  { id: 'stock', header: tr('Pieces'), width: 90, number: true, value: stockOf, paint: byRules([{ as: 'bad', says: tr('Sold out'), when: (p) => levelOf(p) === 'Sold out' }, { as: 'warn', says: tr('Running low'), when: (p) => levelOf(p) === 'Running low' }], { quiet: true }) },
  { id: 'level', header: tr('Stock'), width: 130, value: levelOf, cell: (p) => <StockMark product={p} /> },
  { id: 'state', header: tr('Shop'), width: 140, value: (p) => p.state, cell: (p) => <ShopCell product={p} /> },
  { id: 'do', header: tr('Actions'), width: 200, small: 110, buttons: true, value: () => '', cell: (p) => <RowButtons product={p} /> },
]

function RowButtons({ product: p }: { product: Product }) {
  const { can } = useAccess()
  return (
    <RowActions
      of={p.name}
      items={[
        ...(can('products', 'change') ? [{ label: tr('Edit'), icon: <PencilSimpleIcon aria-hidden />, to: `/products/${p.id}/edit` }] : []),
        // It goes to the bin, and the message has an undo.
        ...(can('products', 'delete') ? [{ label: tr('Delete'), icon: <TrashIcon aria-hidden />, danger: true, run: () => remove([p]) }] : []),
      ]}
    />
  )
}

export function Products() {
  const go = useNavigate()
  const all = products.use()
  const { can } = useAccess()
  const at = look.use()
  const binned = bin.use().length
  const set = (part: Partial<typeof start>) => look.set((now) => ({ ...now, ...part }))
  const rows = useMemo(() => {
    const parts = at.words.trim().toLowerCase().split(/\s+/)
    return all
      .filter((p) => (at.shape === 'any' || p.shape === at.shape) && (at.level === 'any' || levelOf(p) === at.level) && (at.state === 'any' || p.state === at.state))
      .filter((p) => { const text = `${p.name} ${p.sizes.map((s) => s.code).join(' ')}`.toLowerCase(); return parts.every((w) => text.includes(w)) })
      .sort(sorts[at.order])
  }, [all, at])
  const low = all.filter((p) => levelOf(p) === 'Running low').length
  const out = all.filter((p) => levelOf(p) === 'Sold out').length
  const clear = () => look.set((now) => ({ ...start, view: now.view, order: now.order }))
  const filtered = at.words || at.shape !== 'any' || at.level !== 'any' || at.state !== 'any'

  const empty = all.length
    ? <Empty title={tr('Nothing matches')} action={<Button look="secondary" size="small" onClick={clear}>{tr('Clear filters')}</Button>} />
    : <Empty title={tr('No products yet')} action={can('products', 'add') && <LinkButton to="/products/new">{tr('Add product')}</LinkButton>}>{tr('Add the first one, and it shows up here and in the shop.')}</Empty>

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{tr('Products')}</h1>
          <p className="mt-1 text-ink-2">{tr('{n} tiles. {x}.', { n: all.length, x: [low && tr('{low} {x} running low', { low, x: low === 1 ? tr('is') : tr('are') }), out && tr('{out} {x} sold out', { out, x: out === 1 ? tr('is') : tr('are') })].filter(Boolean).join(tr(', and ')) || tr('All are in stock') })}</p>
        </div>
        <div className="flex gap-2">
          {can('products', 'delete') && <LinkButton look="secondary" to="/products/bin"><TrashIcon aria-hidden />{tr('Bin')}{binned > 0 && <span className="text-ink-2">{binned}</span>}</LinkButton>}
          {can('products', 'add') && <LinkButton to="/products/new"><PlusIcon aria-hidden />{tr('Add product')}</LinkButton>}
        </div>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <TextField hideLabel label={tr('Search products')} placeholder={tr('Name or code')} className="min-w-44 flex-1 max-sm:basis-full sm:max-w-64" before={<MagnifyingGlassIcon aria-hidden />} value={at.words} onValueChange={(words) => set({ words })} />
        <Select hideLabel label={tr('Pattern')} className="w-40 max-sm:min-w-28 max-sm:flex-1" value={at.shape} onChange={(shape) => set({ shape })} options={[{ value: 'any', label: tr('All patterns') }, ...tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={18} className="rounded-xs" /> }))]} />
        <Select hideLabel label={tr('Stock')} className="w-36 max-sm:min-w-28 max-sm:flex-1" value={at.level} onChange={(level) => set({ level })} options={[{ value: 'any', label: tr('Any stock') }, ...levels.map((l) => ({ value: l, label: tr(l) }))]} />
        <Select hideLabel label={tr('Shop')} className="w-36 max-sm:min-w-28 max-sm:flex-1" value={at.state} onChange={(state) => set({ state })} options={[{ value: 'any', label: tr('Everything') }, ...states.map((s) => ({ value: s, label: tr(s) }))]} />
        {filtered && <Button look="quiet" onClick={clear}>{tr('Clear')}</Button>}
        <span className="ms-auto flex gap-2">
          {at.view === 'grid' && <Select hideLabel label={tr('Sort by')} className="w-36" value={at.order} onChange={(order) => set({ order })} options={[{ value: 'name', label: tr('By name') }, { value: 'new', label: tr('Newest') }, { value: 'price', label: tr('Cheapest') }, { value: 'stock', label: tr('Least stock') }]} />}
          <ButtonGroup label={tr('View')}>
            <Button look="secondary" icon className="h-10 aria-pressed:bg-fill-strong" aria-label={tr('Grid')} aria-pressed={at.view === 'grid'} onClick={() => set({ view: 'grid' })}><SquaresFourIcon aria-hidden /></Button>
            <Button look="secondary" icon className="h-10 aria-pressed:bg-fill-strong" aria-label={tr('List')} aria-pressed={at.view === 'list'} onClick={() => set({ view: 'list' })}><ListIcon aria-hidden /></Button>
          </ButtonGroup>
        </span>
      </div>
      <p role="status" className="sr-only">{tr('{n} products shown', { n: rows.length })}</p>
      {!rows.length ? empty : at.view === 'grid' ? (
        <ul aria-label={tr('Products')} className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
          {rows.map((p) => (
            <li key={p.id} className="group relative">
              <div className="overflow-hidden rounded-xl ring-1 ring-line group-hover:ring-2 group-hover:ring-act">
                <Picture product={p} className="block aspect-square w-full" />
              </div>
              <div className="mt-2.5 flex items-start gap-1">
                <div className="min-w-0 flex-1">
                  {/* The link covers the whole tile, and the menu sits above it. */}
                  <TextLink alone to={`/products/${p.id}`} className="block truncate after:absolute after:inset-0">{p.name}</TextLink>
                  <p className="text-ink-2">{from(p)}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-ink-2"><StockMark product={p} count={count(stockOf(p))} />{p.state !== 'On sale' && <Badge>{tr(p.state)}</Badge>}</p>
                </div>
                {entriesFor(p, go, can).length > 0 && <span className="relative z-1 -me-1.5"><Menu align="end" trigger={<Button look="quiet" size="small" icon aria-label={tr('Actions for {name}', { name: p.name })}><DotsThreeIcon weight="bold" /></Button>} entries={entriesFor(p, go, can)} /></span>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <DataTable
          label={tr('Products')} rows={rows} columns={columns} getId={(p) => p.id} nameRow={(p) => p.name} pageSize={12} sizes={[12, 25, 50]} sort={{ id: 'name' }} choose file="products" tint={(p) => (levelOf(p) === 'Sold out' ? 'bad' : undefined)}
          actions={can('products', 'change') || can('products', 'delete') ? (picked, done) => (
            <>
              {can('products', 'change') && <>
              <Button look="secondary" onClick={() => { setState(picked, 'On sale'); done() }}>{tr('Put on sale')}</Button>
              <Button look="secondary" onClick={() => { setState(picked, 'Hidden'); done() }}>{tr('Hide')}</Button>
              </>}
              {can('products', 'delete') && <Button look="danger" onClick={() => { remove(picked); done() }}>{tr('Move to the bin')}</Button>}
            </>
          ) : undefined}
        />
      )}
    </>
  )
}
