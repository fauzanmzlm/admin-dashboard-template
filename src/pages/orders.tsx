import { CaretDownIcon, CaretLeftIcon, CaretRightIcon, CaretUpIcon, CopyIcon, DotsThreeIcon, InvoiceIcon, MagnifyingGlassIcon, PackageIcon, TruckIcon, XIcon } from '@phosphor-icons/react'
import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  type PaginationState,
  type RowSelectionState,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  type SortingState,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { useEffect, useMemo, useState } from 'react'
import { type Order, type Status, statuses } from '@/demo/data'
import { invoiceFor } from '@/demo/invoices'
import { StatusMark } from '@/demo/status'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { useAccess } from '@/lib/access'
import { useData } from '@/lib/api'
import { cx } from '@/lib/cx'
import { count, day, money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { useMoves } from '@/lib/motion'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { TextField } from '@/ui/field'
import { Menu } from '@/ui/menu'
import { Failed, Waiting } from '@/ui/panel'
import { Select } from '@/ui/select'
import { Tabs } from '@/ui/tabs'
import { toast } from '@/ui/toast'

const features = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { basic: sortFn_basic, text: sortFn_text },
})

const helper = createColumnHelper<typeof features, Order>()
const columns = helper.columns([
  helper.accessor('customer', {
    header: tr('Customer'),
    sortFn: 'text',
    cell: ({ row: { original: o } }) => (
      <span className="flex items-center gap-3">
        <Tile id={o.tile} size={32} className="shrink-0 rounded-[5px]" />
        <span className="min-w-0">
          <span className="block truncate font-[560]">{o.customer}</span>
          <span className="block truncate text-[0.8125rem] text-ink-2">{o.city}</span>
        </span>
      </span>
    ),
  }),
  helper.accessor('id', { header: tr('Order'), sortFn: 'basic' }),
  helper.accessor((o) => tiles[o.tile].name, { id: 'tile', header: tr('Tile'), sortFn: 'text' }),
  helper.accessor('placed', { header: tr('Placed'), sortFn: 'basic', cell: (c) => day(c.getValue()) }),
  helper.accessor('pieces', { header: tr('Pieces'), sortFn: 'basic', cell: (c) => count(c.getValue()) }),
  helper.accessor('total', { header: tr('Total'), sortFn: 'basic', cell: (c) => money(c.getValue()) }),
  helper.accessor('status', { header: tr('Status'), sortFn: 'text', cell: (c) => <StatusMark status={c.getValue()} /> }),
])
const numeric = ['pieces', 'total']
/** Measured on the table itself and in rem, so larger text also hides them sooner. */
const narrow: Record<string, string> = { tile: '@max-[58rem]/orders:hidden', placed: '@max-[43rem]/orders:hidden', pieces: '@max-[43rem]/orders:hidden' }
const none: Order[] = []

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast(tr('Order number {text} copied', { text }))
  } catch {
    toast(tr('The browser blocked copying'), { detail: tr('The order number is {text}.', { text }), bad: true })
  }
}

export function Orders() {
  const { data, failed, reload } = useData('/orders')
  const mayMove = useAccess().can('orders', 'change')
  const [orders, setOrders] = useState<Order[]>()
  useEffect(() => setOrders(data), [data])

  const [status, setStatus] = useState<'All' | Status>('All')
  const [tile, setTile] = useState<'any' | TileId>('any')
  const [search, setSearch] = useState('')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'id', desc: true }])
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 12 })
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const found = useMemo(() => {
    const words = search.trim().toLowerCase()
    return (orders ?? none).filter(
      (o) => (tile === 'any' || o.tile === tile) && (!words || `${o.customer} ${o.city} ${o.id}`.toLowerCase().includes(words)),
    )
  }, [orders, search, tile])
  const rows = useMemo(() => (status === 'All' ? found : found.filter((o) => o.status === status)), [found, status])

  // A new filter starts at page one, with nothing hidden still selected.
  useEffect(() => {
    setPagination((p) => ({ ...p, pageIndex: 0 }))
    setRowSelection({})
  }, [search, tile, status])

  const moves = useMoves<HTMLTableSectionElement>({ swap: true })
  const table = useTable({
    features,
    columns,
    data: rows,
    getRowId: (o) => o.id,
    state: { sorting, pagination, rowSelection },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    autoResetPageIndex: false,
  })

  const chosen = Object.keys(rowSelection).filter((id) => rowSelection[id])
  const move = (ids: string[], to: Status) => {
    const before = orders
    setOrders((list) => list?.map((o) => (ids.includes(o.id) ? { ...o, status: to } : o)))
    setRowSelection({})
    toast(ids.length === 1 ? tr('Order {ids} moved to {to}', { ids: ids[0], to }) : tr('{n} orders moved to {to}', { n: ids.length, to }), { undo: () => setOrders(before) })
  }
  const clear = () => {
    setSearch('')
    setTile('any')
    setStatus('All')
  }

  const page = table.getRowModel().rows
  const pages = Math.max(1, Math.ceil(rows.length / pagination.pageSize))
  const first = pagination.pageIndex * pagination.pageSize + 1
  const late = orders?.filter((o) => o.status === 'Payment late') ?? none

  return (
    <>
      <h1>{tr('Orders')}</h1>
      <p className="mt-1 mb-5 min-h-5 text-ink-2">
        {late.length > 0 && tr('{n} payments are late, worth {late} together.', { n: late.length, late: money(late.reduce((sum, o) => sum + o.total, 0)) })}
      </p>

      <Tabs
        label={tr('Order status')}
        value={status}
        onChange={(v) => setStatus(v as typeof status)}
        tabs={(['All', ...statuses] as const).map((s) => ({ value: s, label: tr(s), count: orders && (s === 'All' ? found.length : found.filter((o) => o.status === s).length) }))}
      >
        <div className="flex min-h-18 items-center gap-2 py-4">
          {chosen.length ? (
            <div className="flex min-h-10 flex-1 flex-wrap items-center gap-2" role="group" aria-label={tr('Actions for selected orders')}>
              <span className="me-2 font-[560]">{tr('{n} selected', { n: chosen.length })}</span>
              <Button look="secondary" onClick={() => move(chosen, 'Packing')}><PackageIcon aria-hidden /> {tr('Start packing')}</Button>
              <Button look="secondary" onClick={() => move(chosen, 'Shipped')}><TruckIcon aria-hidden /> {tr('Mark as shipped')}</Button>
              <Button look="quiet" onClick={() => setRowSelection({})}>{tr('Clear')}</Button>
            </div>
          ) : (
            <>
              <TextField
                className="min-w-0 flex-1 sm:max-w-72"
                label={tr('Search orders')}
                hideLabel
                placeholder={tr('Customer, city or number')}
                value={search}
                onValueChange={setSearch}
                before={<MagnifyingGlassIcon className="shrink-0" aria-hidden />}
                after={search && <button type="button" aria-label={tr('Clear search')} onClick={() => setSearch('')} className="-me-1 rounded p-1 hover:text-ink"><XIcon aria-hidden /></button>}
              />
              <Select className="w-36 sm:w-40" label={tr('Tile')} hideLabel value={tile} onChange={setTile} options={[{ value: 'any', label: tr('All tiles') }, ...tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={18} className="rounded-xs" /> }))]} />
            </>
          )}
        </div>

        {failed ? (
          <Failed what={tr('Orders')} retry={reload} />
        ) : !orders ? (
          <div className="grid gap-2">{Array.from({ length: 8 }, (_, i) => <Waiting key={i} what={tr('orders')} className="h-12" />)}</div>
        ) : !rows.length ? (
          <div className="grid justify-items-center gap-3 py-16 text-center">
            <Tile id="plain" size={56} className="rounded-lg ring-1 ring-line" />
            {orders.length ? (
              <>
                <p className="text-ink-2">{tr('No orders match these filters.')}</p>
                <Button look="secondary" size="small" onClick={clear}>{tr('Clear filters')}</Button>
              </>
            ) : (
              <p className="max-w-xs text-ink-2">{tr('No orders yet. New ones appear here as soon as a customer pays.')}</p>
            )}
          </div>
        ) : (
          <>
            <div className="@container/orders">
            <table data-sheet="flush" className="w-full table-fixed max-sm:block">
              <caption className="sr-only">{tr('Orders')}</caption>
              <thead className="max-sm:hidden">
                {table.getHeaderGroups().map((group) => (
                  <tr key={group.id} className="border-b border-line text-start text-[0.8125rem] text-ink-2">
                    <th className="w-9 py-2 text-start soft:w-12">
                      {mayMove && <Checkbox aria-label={tr('Select this page')} checked={table.getIsAllPageRowsSelected()} indeterminate={!table.getIsAllPageRowsSelected() && page.some((r) => rowSelection[r.id])} onCheckedChange={(on) => table.toggleAllPageRowsSelected(on)} />}
                    </th>
                    {group.headers.map((h) => {
                      const sorted = h.column.getIsSorted()
                      const end = numeric.includes(h.column.id)
                      return (
                        <th key={h.id} aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : 'none'} className={cx('py-2 pe-4 font-[450]', end ? 'text-end' : 'text-start', narrow[h.column.id], h.column.id === 'customer' ? 'w-[30%]' : h.column.id === 'tile' ? 'w-30' : h.column.id === 'status' ? 'w-34' : undefined)}>
                          <button type="button" onClick={h.column.getToggleSortingHandler()} className={cx('inline-flex items-center gap-1 rounded hover:text-ink', sorted && 'font-[560] text-ink', end && 'flex-row-reverse')}>
                            <table.FlexRender header={h} />
                            {sorted === 'asc' ? <CaretUpIcon size={12} weight="bold" aria-hidden /> : <CaretDownIcon size={12} weight="bold" aria-hidden className={sorted ? undefined : 'opacity-0'} />}
                          </button>
                        </th>
                      )
                    })}
                    <th className="w-10 soft:w-13"><span className="sr-only">{tr('Actions')}</span></th>
                  </tr>
                ))}
              </thead>
              <tbody ref={moves} className="max-sm:block">
                {page.map((row) => {
                  const o = row.original
                  const more = (
                    <Menu
                      align="end"
                      trigger={<Button look="quiet" size="small" icon aria-label={tr('Actions for order {id}', { id: o.id })} className="max-sm:size-11"><DotsThreeIcon weight="bold" /></Button>}
                      entries={[
                        { label: tr('Copy order number'), icon: <CopyIcon />, run: () => void copy(o.id) },
                        { label: tr('See invoice'), icon: <InvoiceIcon />, to: `/invoices/${invoiceFor(o.id)}` },
                        'line',
                        { label: tr('Start packing'), icon: <PackageIcon />, disabled: o.status === 'Packing' || o.status === 'Shipped', run: () => move([o.id], 'Packing') },
                        { label: tr('Mark as shipped'), icon: <TruckIcon />, disabled: o.status === 'Shipped', run: () => move([o.id], 'Shipped') },
                      ]}
                    />
                  )
                  return (
                    <tr key={row.id} data-move={row.id} className={cx('border-b border-line max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto_2.75rem] max-sm:items-center max-sm:gap-x-2 max-sm:py-2 soft:max-sm:ps-3', rowSelection[row.id] ? 'bg-fill' : 'hover:bg-side')}>
                      <td className="py-2 max-sm:hidden">
                        {mayMove && <Checkbox aria-label={tr('Select order {id}', { id: o.id })} checked={!!rowSelection[row.id]} onCheckedChange={(on) => row.toggleSelected(on)} />}
                      </td>
                      {row.getAllCells().map((cell) => {
                        const id = cell.column.id
                        return (
                          <td key={cell.id} className={cx('truncate py-2 pe-4 max-sm:p-0', numeric.includes(id) && 'text-end', narrow[id], !['customer', 'status'].includes(id) && 'max-sm:hidden')}>
                            {id === 'status' ? (
                              <span className="max-sm:grid max-sm:justify-items-end max-sm:gap-0.5 max-sm:text-[0.8125rem]">
                                <span className="text-sm font-[560] sm:hidden">{money(o.total)}</span>
                                <table.FlexRender cell={cell} />
                              </span>
                            ) : (
                              <table.FlexRender cell={cell} />
                            )}
                          </td>
                        )
                      })}
                      <td className="text-end">{more}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            </div>
            <nav aria-label={tr('Pages')} className="flex items-center justify-between gap-2 pt-4 text-ink-2">
              <span>{tr('{first} to {Math} of {n}', { first, Math: Math.min(first + pagination.pageSize - 1, rows.length), n: rows.length })}</span>
              <span className="flex gap-1.5">
                <Button look="secondary" icon aria-label={tr('Previous page')} disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><CaretLeftIcon className="rtl:-scale-x-100" /></Button>
                <Button look="secondary" icon aria-label={tr('Next page')} disabled={pagination.pageIndex + 1 >= pages} onClick={() => table.nextPage()}><CaretRightIcon className="rtl:-scale-x-100" /></Button>
              </span>
            </nav>
          </>
        )}
      </Tabs>
    </>
  )
}
