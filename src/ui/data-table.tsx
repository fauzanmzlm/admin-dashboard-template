import { ArrowDownIcon, ArrowLineLeftIcon, ArrowLineRightIcon, ArrowUpIcon, CaretDownIcon, CaretUpIcon, ColumnsIcon, DotsThreeVerticalIcon, DownloadSimpleIcon, EyeSlashIcon, MagnifyingGlassIcon, PushPinSlashIcon } from '@phosphor-icons/react'
import {
  type Column as TableColumn,
  type ColumnPinningState,
  columnPinningFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSelectionFeature,
  type RowSelectionState,
  rowSortingFeature,
  type SortingState,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { type ReactNode, useMemo, useState } from 'react'
import { saveFile, toCsv } from '@/lib/csv'
import { useMoves } from '@/lib/motion'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { useSettings } from '@/lib/settings'
import { Empty, Pagination } from './bits'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { TextField } from './field'
import { Menu, type MenuEntry } from './menu'

export type Column<T> = {
  id: string
  header: string
  /** What to sort, search and export. */
  value: (row: T) => string | number
  /** How to draw it. The value itself is used when this is left out. */
  cell?: (row: T) => ReactNode
  /** Lines numbers up on the far side. */
  number?: boolean
  width?: number
  /** Hidden at first. People can turn it on. */
  hidden?: boolean
  /** Holds buttons, so it can't be sorted and its header is only read aloud. */
  buttons?: boolean
}

type Props<T> = {
  label: string
  rows: T[]
  columns: Column<T>[]
  getId: (row: T) => string
  /** Names a row for screen readers, such as "order 48213". */
  nameRow?: (row: T) => string
  search?: string
  pageSize?: number
  sort?: { id: string; desc?: boolean }
  /** Adds tick boxes. Returns the buttons to show for the ticked rows. */
  actions?: (rows: T[], clear: () => void) => ReactNode
  /** Lets people hide columns. */
  choose?: boolean
  /** Lets people resize columns and pin them to a side. */
  adjust?: boolean
  /** Adds an export button, and names the file. */
  file?: string
  /** Extra filters, beside the search. */
  filters?: ReactNode
  empty?: string
}

const features = tableFeatures({
  rowSortingFeature, rowPaginationFeature, rowSelectionFeature, columnVisibilityFeature, columnSizingFeature, columnResizingFeature, columnPinningFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
})
const compare = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare

export function DataTable<T extends object>({ label, rows, columns, getId, nameRow = getId, search, pageSize = 10, sort, actions, choose, adjust, file, filters, empty = 'Nothing here yet.' }: Props<T>) {
  const [{ dir }] = useSettings()
  const [words, setWords] = useState('')
  const [sorting, setSorting] = useState<SortingState>(sort ? [{ id: sort.id, desc: !!sort.desc }] : [])
  const [page, setPage] = useState(0)
  const [picked, setPicked] = useState<RowSelectionState>({})
  const [shown, setShown] = useState<Record<string, boolean>>(() => Object.fromEntries(columns.map((c) => [c.id, !c.hidden])))
  const [pins, setPins] = useState<ColumnPinningState>({ start: [], end: [] })

  const defs = useMemo(() => {
    const helper = createColumnHelper<typeof features, T>()
    return helper.columns(
      columns.map((c) =>
        helper.accessor((row) => c.value(row), {
          id: c.id, header: c.header, size: c.width ?? 150, minSize: 80, maxSize: 480, sortDescFirst: !!c.number,
          sortFn: (a, b) => {
            const [x, y] = [c.value(a.original), c.value(b.original)]
            return typeof x === 'number' && typeof y === 'number' ? x - y : compare(String(x), String(y))
          },
          cell: (info) => c.cell?.(info.row.original) ?? (typeof c.value(info.row.original) === 'number' ? count(Number(c.value(info.row.original))) : c.value(info.row.original)),
        }),
      ),
    )
  }, [columns])

  const found = useMemo(() => {
    const parts = words.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return parts.length ? rows.filter((r) => parts.every((p) => columns.some((c) => String(c.value(r)).toLowerCase().includes(p)))) : rows
  }, [rows, words, columns])
  const pages = Math.max(1, Math.ceil(found.length / pageSize))
  const at = Math.min(page, pages - 1)

  const table = useTable({
    features,
    columns: defs,
    data: found,
    getRowId: getId,
    columnResizeMode: 'onChange',
    columnResizeDirection: dir,
    enableSortingRemoval: false,
    autoResetPageIndex: false,
    state: { sorting, rowSelection: picked, columnVisibility: shown, columnPinning: pins, pagination: { pageIndex: at, pageSize } },
    onSortingChange: (next) => {
      setSorting(next)
      setPage(0)
    },
    onRowSelectionChange: setPicked,
    onColumnVisibilityChange: setShown,
    onColumnPinningChange: setPins,
  })

  // Rows slide to their new places when someone sorts.
  const moves = useMoves<HTMLTableSectionElement>({ swap: true })
  const byId = new Map(columns.map((c) => [c.id, c]))
  const body = table.getRowModel().rows
  const heads = table.getHeaderGroups()[0]?.headers ?? []
  // Only what can still be seen counts as ticked, so a filter never hides rows from a bulk action.
  const chosen = found.filter((r) => picked[getId(r)])
  const clear = () => setPicked({})
  const many = heads.length + (actions ? 1 : 0) + (adjust ? 1 : 0)
  const tick = actions ? 44 : 0

  const pinStyle = (column: TableColumn<typeof features, T, unknown>) => {
    const side = column.getIsPinned()
    return side === 'start' ? { insetInlineStart: column.getStart('start') + tick } : side === 'end' ? { insetInlineEnd: column.getAfter('end') } : undefined
  }
  const pinLook = (column: TableColumn<typeof features, T, unknown>) => {
    const side = column.getIsPinned()
    return side && cx('sticky z-1', side === 'start' ? 'border-e border-line' : 'border-s border-line')
  }
  const save = () => {
    const seen = table.getVisibleLeafColumns().flatMap((c) => byId.get(c.id) ?? [])
    saveFile(`${file}.csv`, toCsv([seen.map((c) => c.header), ...table.getSortedRowModel().rows.map((r) => seen.map((c) => c.value(r.original)))]))
  }
  const visible = columns.filter((c) => shown[c.id]).length

  return (
    <div className="min-w-0">
      {(search || filters || choose || file || actions) && (
        <div className="flex min-h-10 flex-wrap items-center gap-2 pb-4">
          {actions && chosen.length ? (
            <div role="group" aria-label="Actions for ticked rows" className="flex flex-1 flex-wrap items-center gap-2">
              <span role="status" className="me-2 font-[560]">{chosen.length} selected</span>
              {actions(chosen, clear)}
              <Button look="quiet" onClick={clear}>Clear</Button>
            </div>
          ) : (
            <>
              {search && (
                <TextField
                  hideLabel
                  className="min-w-40 flex-1 sm:max-w-72"
                  label={`Search ${label.toLowerCase()}`}
                  placeholder={search}
                  before={<MagnifyingGlassIcon aria-hidden />}
                  value={words}
                  onValueChange={(v) => {
                    setWords(v)
                    setPage(0)
                  }}
                />
              )}
              {filters}
              <span className="ms-auto flex gap-2">
                {choose && <Menu align="end" trigger={<Button look="secondary" className="h-10"><ColumnsIcon aria-hidden /> Columns</Button>} entries={columns.map((c): MenuEntry => ({ label: c.header, checked: !!shown[c.id], disabled: !!shown[c.id] && visible === 1, run: () => setShown((s) => ({ ...s, [c.id]: !s[c.id] })) }))} />}
                {file && <Button look="secondary" className="h-10" onClick={save}><DownloadSimpleIcon aria-hidden /> Export</Button>}
              </span>
            </>
          )}
        </div>
      )}
      <div role="region" aria-label={`${label}, scrolls sideways`} tabIndex={0} className="overflow-x-auto -outline-offset-2">
        <table className="table-fixed" style={adjust ? { width: '100%', minWidth: table.getTotalSize() + tick } : { width: '100%', minWidth: Math.min(table.getTotalSize() + tick, 1200) }}>
          <caption className="sr-only">{label}</caption>
          <colgroup>
            {actions && <col style={{ width: tick }} />}
            {heads.map((h) => <col key={h.id} style={{ width: h.getSize() }} />)}
            {/* Takes up the spare room, so the other columns keep the width people gave them. */}
            {adjust && <col />}
          </colgroup>
          <thead>
            <tr className="border-b border-line text-[0.8125rem] text-ink-2">
              {actions && (
                <th className={cx('px-3 py-2 text-start', pins.start.length > 0 && 'sticky start-0 z-2 bg-panel')}>
                  <Checkbox aria-label="Select this page" checked={body.length > 0 && table.getIsAllPageRowsSelected()} indeterminate={!table.getIsAllPageRowsSelected() && body.some((r) => picked[r.id])} onCheckedChange={(on) => table.toggleAllPageRowsSelected(on)} />
                </th>
              )}
              {heads.map((h) => {
                const c = byId.get(h.column.id)
                const sorted = h.column.getIsSorted()
                const pinned = h.column.getIsPinned()
                if (c?.buttons) return <th key={h.id} scope="col" style={pinStyle(h.column)} className="relative px-3 py-2"><span className="sr-only">{c.header}</span></th>
                return (
                  <th key={h.id} scope="col" aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : 'none'} style={pinStyle(h.column)} className={cx('px-3 py-2 font-[450]', pinned ? pinLook(h.column) : 'relative', pinned && 'bg-panel')}>
                    <span className={cx('flex items-center gap-1', c?.number && 'justify-end')}>
                      <button type="button" onClick={() => h.column.toggleSorting()} className={cx('flex min-w-0 items-center gap-1 rounded hover:text-ink', sorted && 'font-[560] text-ink', c?.number && 'flex-row-reverse')}>
                        <span className="truncate">{c?.header}</span>
                        {sorted === 'asc' ? <CaretUpIcon size={12} weight="bold" aria-hidden className="shrink-0" /> : <CaretDownIcon size={12} weight="bold" aria-hidden className={cx('shrink-0', !sorted && 'opacity-0')} />}
                      </button>
                      {adjust && (
                        <span className={cx(!c?.number && 'ms-auto')}>
                          <Menu
                            align="end"
                            trigger={<Button look="quiet" size="small" icon className="-my-1" aria-label={`Options for ${c?.header}`}><DotsThreeVerticalIcon weight="bold" aria-hidden /></Button>}
                            entries={[
                              { label: 'Sort up', icon: <ArrowUpIcon />, run: () => h.column.toggleSorting(false) },
                              { label: 'Sort down', icon: <ArrowDownIcon />, run: () => h.column.toggleSorting(true) },
                              'line',
                              { label: 'Pin to the start', icon: <ArrowLineLeftIcon className="rtl:-scale-x-100" />, disabled: pinned === 'start', run: () => h.column.pin('start') },
                              { label: 'Pin to the end', icon: <ArrowLineRightIcon className="rtl:-scale-x-100" />, disabled: pinned === 'end', run: () => h.column.pin('end') },
                              { label: 'Unpin', icon: <PushPinSlashIcon />, disabled: !pinned, run: () => h.column.pin(false) },
                              'line',
                              { label: 'Hide', icon: <EyeSlashIcon />, disabled: visible === 1, run: () => setShown((s) => ({ ...s, [h.column.id]: false })) },
                            ]}
                          />
                        </span>
                      )}
                    </span>
                    {adjust && (
                      <span
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={`Width of ${c?.header}`}
                        aria-valuenow={h.getSize()}
                        aria-valuemin={80}
                        aria-valuemax={480}
                        tabIndex={0}
                        onMouseDown={h.getResizeHandler()}
                        onTouchStart={h.getResizeHandler()}
                        onDoubleClick={() => h.column.resetSize()}
                        onKeyDown={(e) => {
                          const step = { ArrowRight: 16, ArrowLeft: -16 }[e.key]
                          if (!step) return
                          e.preventDefault()
                          const size = h.getSize() + step * (dir === 'rtl' ? -1 : 1)
                          table.setColumnSizing((all) => ({ ...all, [h.column.id]: Math.min(480, Math.max(80, size)) }))
                        }}
                        className={cx('absolute inset-y-1.5 -end-1.5 z-1 w-3 cursor-col-resize touch-none after:absolute after:inset-y-0 after:start-1/2 after:w-px after:bg-line hover:after:w-0.5 hover:after:bg-ink', h.column.getIsResizing() && 'after:w-0.5 after:bg-ink')}
                      />
                    )}
                  </th>
                )
              })}
              {adjust && <td />}
            </tr>
          </thead>
          <tbody ref={moves}>
            {body.map((row) => {
              const on = !!picked[row.id]
              const ground = on ? 'bg-fill' : 'bg-panel group-hover:bg-side'
              return (
                <tr key={row.id} data-move={row.id} className={cx('group border-b border-line', on ? 'bg-fill' : 'hover:bg-side')}>
                  {actions && (
                    <td className={cx('px-3 py-2.5', pins.start.length > 0 && cx('sticky start-0 z-1', ground))}>
                      <Checkbox aria-label={`Select ${nameRow(row.original)}`} checked={on} onCheckedChange={(next) => row.toggleSelected(next)} />
                    </td>
                  )}
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} style={pinStyle(cell.column)} className={cx('truncate px-3 py-2.5', byId.get(cell.column.id)?.number && 'text-end', cell.column.getIsPinned() && cx(pinLook(cell.column), ground))}>
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                  {adjust && <td />}
                </tr>
              )
            })}
            {!body.length && (
              <tr>
                <td colSpan={many}>
                  {rows.length ? <Empty title="Nothing matches" action={words && <Button look="secondary" size="small" onClick={() => setWords('')}>Clear search</Button>} /> : <Empty title={empty} />}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {found.length > pageSize && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
          <p role="status" className="text-ink-2">{count(at * pageSize + 1)} to {count(Math.min((at + 1) * pageSize, found.length))} of {count(found.length)}</p>
          <Pagination label={`${label}, pages`} page={at + 1} pages={pages} onChange={(n) => setPage(n - 1)} />
        </div>
      )}
    </div>
  )
}
