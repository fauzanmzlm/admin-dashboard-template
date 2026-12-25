import { DotsThreeIcon, ListIcon, MagnifyingGlassIcon, PlusIcon, SquaresFourIcon, TrashIcon } from '@phosphor-icons/react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { cheapest, type Level, levelOf, levels, type Product, products, type State, states, stockOf } from '@/demo/products'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { useAccess } from '@/lib/access'
import { count, price } from '@/lib/format'
import { createStore } from '@/lib/store'
import { Badge } from '@/ui/badge'
import { Empty } from '@/ui/bits'
import { Button, ButtonGroup, LinkButton } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { SelectCell } from '@/ui/edit-cell'
import { TextField } from '@/ui/field'
import { Menu } from '@/ui/menu'
import { Select } from '@/ui/select'
import { TextLink } from '@/ui/text-link'
import { bin, entriesFor, Picture, remove, setState, StockMark } from './parts'

type Order = 'new' | 'name' | 'price' | 'stock'
const start = { view: 'grid' as 'grid' | 'list', words: '', shape: 'any' as TileId | 'any', level: 'any' as Level | 'any', state: 'any' as State | 'any', order: 'name' as Order }
/** Kept while someone opens a product and comes back. */
const look = createStore(start)
const sorts: Record<Order, (a: Product, b: Product) => number> = {
  new: (a, b) => b.added.localeCompare(a.added), name: (a, b) => a.name.localeCompare(b.name), price: (a, b) => cheapest(a) - cheapest(b), stock: (a, b) => stockOf(a) - stockOf(b),
}
const from = (p: Product) => (p.sizes.length > 1 ? `from ${price(cheapest(p))}` : price(cheapest(p)))

function ShopCell({ product: p }: { product: Product }) {
  const { can } = useAccess()
  return can('products', 'change') ? <SelectCell name={`Shop, ${p.name}`} value={p.state} options={states} onChange={(state) => setState([p], state)} /> : p.state
}

const columns: Column<Product>[] = [
  {
    id: 'name', header: 'Product', width: 260, value: (p) => p.name,
    cell: (p) => <span className="flex items-center gap-3"><Picture product={p} across={1} className="size-9 shrink-0 rounded-md ring-1 ring-line" /><TextLink alone to={`/products/${p.id}`} className="truncate">{p.name}</TextLink></span>,
  },
  { id: 'sizes', header: 'Sizes', width: 130, value: (p) => p.sizes.map((s) => s.name.slice(0, 2)).join(', '), cell: (p) => `${p.sizes.map((s) => s.name.slice(0, 2)).join(', ')} cm` },
  { id: 'codes', header: 'Codes', width: 240, value: (p) => p.sizes.map((s) => s.code).join(' '), hidden: true },
  { id: 'price', header: 'Price', width: 110, number: true, value: cheapest, cell: from },
  { id: 'stock', header: 'Pieces', width: 90, number: true, value: stockOf },
  { id: 'level', header: 'Stock', width: 130, value: levelOf, cell: (p) => <StockMark product={p} /> },
  { id: 'state', header: 'Shop', width: 140, value: (p) => p.state, cell: (p) => <ShopCell product={p} /> },
]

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
    ? <Empty title="Nothing matches" action={<Button look="secondary" size="small" onClick={clear}>Clear filters</Button>} />
    : <Empty title="No products yet" action={can('products', 'add') && <LinkButton to="/products/new">Add product</LinkButton>}>Add the first one, and it shows up here and in the shop.</Empty>

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>Products</h1>
          <p className="mt-1 text-ink-2">{all.length} tiles. {[low && `${low} ${low === 1 ? 'is' : 'are'} running low`, out && `${out} ${out === 1 ? 'is' : 'are'} sold out`].filter(Boolean).join(', and ') || 'All are in stock'}.</p>
        </div>
        <div className="flex gap-2">
          {can('products', 'delete') && <LinkButton look="secondary" to="/products/bin"><TrashIcon aria-hidden />Bin{binned > 0 && <span className="text-ink-2">{binned}</span>}</LinkButton>}
          {can('products', 'add') && <LinkButton to="/products/new"><PlusIcon aria-hidden />Add product</LinkButton>}
        </div>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <TextField hideLabel label="Search products" placeholder="Name or code" className="min-w-44 flex-1 max-sm:basis-full sm:max-w-64" before={<MagnifyingGlassIcon aria-hidden />} value={at.words} onValueChange={(words) => set({ words })} />
        <Select hideLabel label="Pattern" className="w-40 max-sm:min-w-28 max-sm:flex-1" value={at.shape} onChange={(shape) => set({ shape })} options={[{ value: 'any', label: 'All patterns' }, ...tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={18} className="rounded-xs" /> }))]} />
        <Select hideLabel label="Stock" className="w-36 max-sm:min-w-28 max-sm:flex-1" value={at.level} onChange={(level) => set({ level })} options={[{ value: 'any', label: 'Any stock' }, ...levels.map((l) => ({ value: l, label: l }))]} />
        <Select hideLabel label="Shop" className="w-36 max-sm:min-w-28 max-sm:flex-1" value={at.state} onChange={(state) => set({ state })} options={[{ value: 'any', label: 'Everything' }, ...states.map((s) => ({ value: s, label: s }))]} />
        {filtered && <Button look="quiet" onClick={clear}>Clear</Button>}
        <span className="ms-auto flex gap-2">
          {at.view === 'grid' && <Select hideLabel label="Sort by" className="w-36" value={at.order} onChange={(order) => set({ order })} options={[{ value: 'name', label: 'By name' }, { value: 'new', label: 'Newest' }, { value: 'price', label: 'Cheapest' }, { value: 'stock', label: 'Least stock' }]} />}
          <ButtonGroup label="View">
            <Button look="secondary" icon className="h-10 aria-pressed:bg-fill-strong" aria-label="Grid" aria-pressed={at.view === 'grid'} onClick={() => set({ view: 'grid' })}><SquaresFourIcon aria-hidden /></Button>
            <Button look="secondary" icon className="h-10 aria-pressed:bg-fill-strong" aria-label="List" aria-pressed={at.view === 'list'} onClick={() => set({ view: 'list' })}><ListIcon aria-hidden /></Button>
          </ButtonGroup>
        </span>
      </div>
      <p role="status" className="sr-only">{rows.length} products shown</p>
      {!rows.length ? empty : at.view === 'grid' ? (
        <ul aria-label="Products" className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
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
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-ink-2"><StockMark product={p} count={count(stockOf(p))} />{p.state !== 'On sale' && <Badge>{p.state}</Badge>}</p>
                </div>
                {entriesFor(p, go, can).length > 0 && <span className="relative z-1 -me-1.5"><Menu align="end" trigger={<Button look="quiet" size="small" icon aria-label={`Actions for ${p.name}`}><DotsThreeIcon weight="bold" /></Button>} entries={entriesFor(p, go, can)} /></span>}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <DataTable
          label="Products" rows={rows} columns={columns} getId={(p) => p.id} nameRow={(p) => p.name} pageSize={12} sizes={[12, 25, 50]} sort={{ id: 'name' }} choose file="products" tint={(p) => (levelOf(p) === 'Sold out' ? 'bad' : undefined)}
          actions={can('products', 'change') || can('products', 'delete') ? (picked, done) => (
            <>
              {can('products', 'change') && <>
              <Button look="secondary" onClick={() => { setState(picked, 'On sale'); done() }}>Put on sale</Button>
              <Button look="secondary" onClick={() => { setState(picked, 'Hidden'); done() }}>Hide</Button>
              </>}
              {can('products', 'delete') && <Button look="danger" onClick={() => { remove(picked); done() }}>Move to the bin</Button>}
            </>
          ) : undefined}
        />
      )}
    </>
  )
}
