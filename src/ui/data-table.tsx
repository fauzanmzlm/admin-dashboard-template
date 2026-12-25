import { ArrowDownIcon, ArrowLeftIcon, ArrowLineLeftIcon, ArrowLineRightIcon, ArrowRightIcon, ArrowsDownUpIcon, ArrowUpIcon, CaretDownIcon, CaretUpIcon, ColumnsIcon, DotsThreeVerticalIcon, DownloadSimpleIcon, EyeSlashIcon, ListIcon, MagnifyingGlassIcon, PushPinSlashIcon, SquaresFourIcon, TableIcon } from '@phosphor-icons/react'
import {
  type Column as TableColumn,
  type ColumnPinningState,
  columnOrderingFeature,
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
import { type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { saveFile, toCsv } from '@/lib/csv'
import { cx } from '@/lib/cx'
import { type Filter, type Filters, passes } from '@/lib/filters'
import { count } from '@/lib/format'
import { useMoves } from '@/lib/motion'
import { useSettings } from '@/lib/settings'
import { swallowClick } from '@/lib/swallow-click'
import { Empty, Pagination } from './bits'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { ColumnFilter, FilterTags } from './column-filter'
import { TextField } from './field'
import { Menu, type MenuEntry } from './menu'
import { Failed } from './panel'
import { Segments } from './segments'
import { Select } from './select'
import { Bone, Loading } from './skeleton'
import { type TableView, TableViews } from './table-views'

export type { TableView }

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
  /** Adds a funnel to the heading. It asks for words, numbers, dates, or choices from what the rows hold. */
  filter?: Filter['kind']
  /** What the filter looks at, when that isn't `value`. */
  filterBy?: (row: T) => string | number
  /** How a filter writes a value, such as an amount of money. */
  write?: (value: string | number) => string
}

export type TableLook = {
  /** `cards` puts every row in a box of its own. */
  look?: 'lines' | 'striped' | 'grid' | 'plain' | 'cards'
  height?: 'compact' | 'normal' | 'roomy'
  heading?: 'plain' | 'grey' | 'black'
  frame?: 'open' | 'card'
}

type Props<T> = TableLook & {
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
  /** Colours rows that need someone. Say why in a column too, since not everyone sees the colour. */
  tint?: (row: T) => 'bad' | 'warn' | 'good' | undefined
  /** Lets people choose how many rows a page holds. */
  sizes?: number[]
  /** Ready-made ways to see the table. It opens on the first. */
  views?: TableView[]
  /** Lets people save their own views. Keep what it gives you, and pass it back in `views`. */
  onViews?: (views: TableView[]) => void
  /** Draws a row as a card, and adds a button to switch. Phones start with cards. */
  card?: (row: T) => ReactNode
  /** Draws a row as one line of a list. */
  line?: (row: T) => ReactNode
  /** The rows are on their way. */
  waiting?: boolean
  /** Give it when loading failed. It runs when someone asks to try again. */
  retry?: () => void
  /** Extra filters, beside the search. */
  filters?: ReactNode
  empty?: string
}

const features = tableFeatures({
  rowSortingFeature, rowPaginationFeature, rowSelectionFeature, columnVisibilityFeature, columnOrderingFeature, columnSizingFeature, columnResizingFeature, columnPinningFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
})
const compare = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare

const heights = { compact: 'px-3 py-1', normal: 'px-3 py-2.5', roomy: 'px-3 py-4' }
const looks = {
  lines: '[&_tbody_tr]:border-b [&_tbody_tr]:border-line',
  striped: '',
  grid: '[&_:is(td,th)]:border-e [&_:is(td,th)]:border-b [&_:is(td,th)]:border-line',
  plain: '',
  cards: 'border-separate border-spacing-y-2 [&_td]:border-y [&_td]:border-line [&_td:first-child]:rounded-s-xl [&_td:first-child]:border-s [&_td:last-child]:rounded-e-xl [&_td:last-child]:border-e',
}
const tints = {
  bad: 'bg-bad-fill',
  warn: 'bg-[color-mix(in_srgb,var(--warn)_11%,var(--panel))]',
  good: 'bg-[color-mix(in_srgb,var(--good)_10%,var(--panel))]',
}
/** A coloured heading swaps the theme's colours, so everything inside it stays readable. */
type Vars = Record<`--${string}`, string>
const headings: Record<NonNullable<TableLook['heading']>, [outer?: Vars, inner?: Vars]> = {
  plain: [],
  grey: [{ '--ground': 'var(--fill)', '--over': 'var(--fill-strong)' }, { '--panel': 'var(--ground)', '--fill': 'var(--over)' }],
  black: [
    { '--ground': 'var(--act)', '--text': 'var(--on-act)' },
    { '--panel': 'var(--ground)', '--act': 'var(--text)', '--on-act': 'var(--ground)', '--ink': 'var(--text)', '--focus': 'var(--text)', '--ink-2': 'color-mix(in srgb, var(--text) 85%, var(--ground))', '--ink-3': 'color-mix(in srgb, var(--text) 70%, var(--ground))', '--edge': 'color-mix(in srgb, var(--text) 60%, var(--ground))', '--line': 'color-mix(in srgb, var(--text) 30%, var(--ground))', '--fill': 'color-mix(in srgb, var(--text) 18%, var(--ground))' },
  ],
}

const narrow = '(max-width: 40rem)'
const watch = (tell: () => void) => {
  const query = matchMedia(narrow)
  query.addEventListener('change', tell)
  return () => query.removeEventListener('change', tell)
}

export function DataTable<T extends object>({ label, rows, columns, getId, nameRow = getId, search, pageSize = 10, sizes, sort, actions, choose, adjust, file, filters: extra, empty = 'Nothing here yet.', look = 'lines', height = 'normal', heading = 'plain', frame = 'open', tint, views, onViews, card, line, waiting, retry }: Props<T>) {
  const [{ dir }] = useSettings()
  // A view leaves out what it doesn't mind, and the table's own settings fill it in.
  const settle = (v: Omit<TableView, 'name'>) => ({
    words: v.words ?? '', filters: v.filters ?? {}, sort: v.sort ? { id: v.sort.id, desc: !!v.sort.desc } : sort && { id: sort.id, desc: !!sort.desc },
    hidden: v.hidden ?? columns.filter((c) => c.hidden).map((c) => c.id), order: v.order ?? columns.map((c) => c.id),
  })
  const start = settle(views?.[0] ?? {})
  const [view, setView] = useState(views?.[0]?.name ?? '')
  const [words, setWords] = useState(start.words)
  const [asked, setAsked] = useState<Filters>(start.filters)
  const [sorting, setSorting] = useState<SortingState>(start.sort ? [start.sort] : [])
  const [order, setOrder] = useState(start.order)
  const [size, setSize] = useState(pageSize)
  const [page, setPage] = useState(0)
  const [picked, setPicked] = useState<RowSelectionState>({})
  const [shown, setShown] = useState<Record<string, boolean>>(() => Object.fromEntries(columns.map((c) => [c.id, !start.hidden.includes(c.id)])))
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

  const find = (words: string, asked: Filters) => {
    const parts = words.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const on = columns.flatMap((c) => (asked[c.id] ? [{ by: c.filterBy ?? c.value, f: asked[c.id] as Filter }] : []))
    return parts.length || on.length ? rows.filter((r) => on.every(({ by, f }) => passes(by(r), f)) && parts.every((p) => columns.some((c) => String(c.value(r)).toLowerCase().includes(p)))) : rows
  }
  const found = useMemo(() => find(words, asked), [rows, words, asked, columns])
  const pages = Math.max(1, Math.ceil(found.length / size))
  const at = Math.min(page, pages - 1)
  const ask = (next: Filters) => {
    setAsked(next)
    setPage(0)
  }
  const open = (v: TableView) => {
    const next = settle(v)
    setView(v.name)
    setWords(next.words)
    setSorting(next.sort ? [next.sort] : [])
    setOrder(next.order)
    setShown(Object.fromEntries(columns.map((c) => [c.id, !next.hidden.includes(c.id)])))
    setPicked({})
    ask(next.filters)
  }
  const now = { words, filters: asked, sort: sorting[0], hidden: columns.filter((c) => !shown[c.id]).map((c) => c.id), order }
  const text = (v: ReturnType<typeof settle>) => JSON.stringify([v.words.trim(), columns.map((c) => v.filters[c.id] ?? 0), v.sort, columns.map((c) => v.hidden.includes(c.id)), v.order])
  const opened = views?.find((v) => v.name === view)

  const table = useTable({
    features,
    columns: defs,
    data: found,
    getRowId: getId,
    columnResizeMode: 'onChange',
    columnResizeDirection: dir,
    enableSortingRemoval: false,
    autoResetPageIndex: false,
    state: { sorting, rowSelection: picked, columnVisibility: shown, columnPinning: pins, columnOrder: order, pagination: { pageIndex: at, pageSize: size } },
    onSortingChange: (next) => {
      setSorting(next)
      setPage(0)
    },
    onRowSelectionChange: setPicked,
    onColumnVisibilityChange: setShown,
    onColumnPinningChange: setPins,
    onColumnOrderChange: setOrder,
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

  // Columns move by dragging their heading, or from the menu in it. Pinned ones stay where they are.
  const free = heads.filter((h) => !h.column.getIsPinned()).map((h) => h.column.id)
  const [said, setSaid] = useState('')
  const [drag, setDrag] = useState<{ id: string; to: string; after: boolean }>()
  const dragging = useRef<typeof drag>(undefined)
  const place = (id: string, to: string, after: boolean) => {
    if (id === to) return
    const rest = order.filter((o) => o !== id)
    rest.splice(rest.indexOf(to) + (after ? 1 : 0), 0, id)
    setOrder(rest)
    const seen = rest.filter((o) => free.includes(o))
    setSaid(`${byId.get(id)?.header} is now column ${seen.indexOf(id) + 1} of ${seen.length}.`)
  }
  const pickUp = (id: string) => (e: ReactPointerEvent<HTMLElement>) => {
    if (!adjust || e.button || e.pointerType === 'touch' || !free.includes(id)) return
    const from = e.clientX
    const row = e.currentTarget.closest('tr')
    const done = new AbortController()
    const show = (next: typeof drag) => {
      dragging.current = next
      setDrag(next)
    }
    const stop = () => {
      done.abort()
      show(undefined)
    }
    const { signal } = done
    window.addEventListener('pointermove', (m) => {
      if (!dragging.current && Math.abs(m.clientX - from) < 6) return
      const over = [...(row?.querySelectorAll<HTMLElement>('[data-column]') ?? [])].map((th) => ({ id: th.dataset.column ?? '', box: th.getBoundingClientRect() })).filter((t) => free.includes(t.id))
      const near = over.find((t) => m.clientX >= t.box.left && m.clientX <= t.box.right)
      if (near) show({ id, to: near.id, after: m.clientX > near.box.left + near.box.width / 2 !== (dir === 'rtl') })
      else if (!dragging.current) show({ id, to: id, after: false })
    }, { signal })
    window.addEventListener('pointerup', () => {
      const last = dragging.current
      stop()
      if (!last) return
      swallowClick()
      place(last.id, last.to, last.after)
    }, { signal })
    window.addEventListener('pointercancel', stop, { signal })
    window.addEventListener('keydown', (k) => k.key === 'Escape' && dragging.current && (stop(), swallowClick()), { signal })
  }
  /** Fades the column in hand, and draws a line where it will land. */
  const dropLook = (id: string) => drag && (drag.id === id ? 'opacity-40' : drag.to === id && (drag.after ? 'shadow-[inset_-2px_0_var(--ink)] rtl:shadow-[inset_2px_0_var(--ink)]' : 'shadow-[inset_2px_0_var(--ink)] rtl:shadow-[inset_-2px_0_var(--ink)]'))

  const small = useSyncExternalStore(watch, () => matchMedia(narrow).matches)
  const [chosenAs, setAs] = useState<'table' | 'cards' | 'list'>()
  const as = !card && !line ? 'table' : (chosenAs ?? (small ? (card ? 'cards' : 'list') : 'table'))
  const filterFor = (c: Column<T>, named?: boolean) => (
    <ColumnFilter
      key={c.id} column={c} named={named} value={asked[c.id]}
      onChange={(f) => ask(Object.fromEntries([...Object.entries(asked).filter(([id]) => id !== c.id), ...(f ? [[c.id, f] as const] : [])]))}
      choices={() => [...Map.groupBy(rows, (r) => String((c.filterBy ?? c.value)(r)))].map(([v, all]): [string, number] => [v, all.length]).sort((a, b) => compare(a[0], b[0]))}
    />
  )
  const clearAll = () => {
    setWords('')
    ask({})
  }
  const asking = !!words || Object.keys(asked).length > 0
  // Takes the place of the rows while there are none to show.
  const blank = retry ? <Failed what={label} retry={retry} />
    : waiting ? <Loading what={label.toLowerCase()} className="grid gap-5 py-4">{Array.from({ length: Math.min(size, 8) }, (_, i) => <Bone key={i} className={cx('h-4', ['w-11/12', 'w-4/5', 'w-full'][i % 3])} />)}</Loading>
    : body.length ? undefined
    : rows.length ? <Empty title="Nothing matches" action={asking && <Button look="secondary" size="small" onClick={clearAll}>{Object.keys(asked).length ? 'Clear search and filters' : 'Clear search'}</Button>} />
    : <Empty title={empty} />
  const pad = heights[height]
  const boxed = frame === 'card' && as === 'table'
  const smallest = Math.min(size, ...(sizes ?? []))

  return (
    <div className="min-w-0">
      <p role="status" className="sr-only">{said}</p>
      {views && (
        <TableViews
          label={label} views={views} at={view} changed={!!opened && text(settle(now)) !== text(settle(opened))} now={now} onOpen={open}
          countOf={(v) => find(v.words ?? '', v.filters ?? {}).length}
          onSave={onViews && ((next, to) => { onViews(next); if (to) open(to) })}
        />
      )}
      {(search || extra || choose || file || actions || card || line) && (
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
              {extra}
              {as !== 'table' && columns.filter((c) => c.filter).map((c) => filterFor(c, true))}
              <span className="ms-auto flex flex-wrap gap-2">
                {as !== 'table' && (
                  <Menu
                    align="end"
                    trigger={<Button look="secondary" className="h-10"><ArrowsDownUpIcon aria-hidden /> Sort</Button>}
                    entries={[
                      ...columns.filter((c) => !c.buttons).map((c): MenuEntry => ({ label: c.header, checked: sorting[0]?.id === c.id, run: () => setSorting([{ id: c.id, desc: !!c.number }]) })),
                      'line',
                      { label: 'Going up', checked: !!sorting[0] && !sorting[0].desc, run: () => setSorting(([s]) => (s ? [{ ...s, desc: false }] : [])) },
                      { label: 'Going down', checked: !!sorting[0]?.desc, run: () => setSorting(([s]) => (s ? [{ ...s, desc: true }] : [])) },
                    ]}
                  />
                )}
                {choose && as === 'table' && <Menu align="end" trigger={<Button look="secondary" className="h-10"><ColumnsIcon aria-hidden /> Columns</Button>} entries={columns.map((c): MenuEntry => ({ label: c.header, checked: !!shown[c.id], disabled: !!shown[c.id] && visible === 1, run: () => setShown((s) => ({ ...s, [c.id]: !s[c.id] })) }))} />}
                {file && <Button look="secondary" className="h-10" onClick={save}><DownloadSimpleIcon aria-hidden /> Export</Button>}
                {(card || line) && (
                  <Segments
                    icons label="Show as" value={as} onChange={setAs}
                    options={[{ value: 'table', label: 'Table', icon: <TableIcon /> }, ...(card ? [{ value: 'cards' as const, label: 'Cards', icon: <SquaresFourIcon /> }] : []), ...(line ? [{ value: 'list' as const, label: 'List', icon: <ListIcon /> }] : [])]}
                  />
                )}
              </span>
            </>
          )}
        </div>
      )}
      <FilterTags columns={columns} filters={asked} onChange={ask} />
      {as !== 'table' ? (
        blank ?? (
          <ul aria-label={label} className={as === 'cards' ? 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-3' : 'divide-y divide-line rounded-xl bg-panel ring-1 ring-line'}>
            {body.map((row) => {
              const colour = tint?.(row.original)
              return (
              <li key={row.id} className={cx('flex min-w-0 items-start gap-3 p-4', as === 'cards' ? 'rounded-xl ring-1 ring-line' : 'first:rounded-t-xl last:rounded-b-xl', picked[row.id] ? 'bg-fill' : colour ? tints[colour] : 'bg-panel')}>
                {actions && <Checkbox aria-label={`Select ${nameRow(row.original)}`} checked={!!picked[row.id]} onCheckedChange={(next) => row.toggleSelected(next)} />}
                <div className="min-w-0 flex-1">{as === 'cards' && card ? card(row.original) : line?.(row.original)}</div>
              </li>
              )
            })}
          </ul>
        )
      ) : (
      <div role="region" aria-label={`${label}, scrolls sideways`} tabIndex={0} className={cx('relative overflow-x-auto -outline-offset-2', boxed && 'rounded-xl bg-panel ring-1 ring-line')}>
        <table className={cx('table-fixed', looks[look], boxed ? '[&_tbody_tr:last-child]:border-b-0 [&_tbody_tr:last-child_td]:border-b-0' : look === 'grid' && 'border-s border-t border-line')} style={adjust ? { width: '100%', minWidth: table.getTotalSize() + tick } : { width: '100%', minWidth: Math.min(table.getTotalSize() + tick, 1200) }}>
          <caption className="sr-only">{label}</caption>
          <colgroup>
            {actions && <col style={{ width: tick }} />}
            {heads.map((h) => <col key={h.id} style={{ width: h.getSize() }} />)}
            {/* Takes up the spare room, so the other columns keep the width people gave them. */}
            {adjust && <col />}
          </colgroup>
          <thead style={headings[heading][0] as CSSProperties}>
            <tr style={headings[heading][1] as CSSProperties} className={cx('text-[0.8125rem] text-ink-2', heading === 'plain' ? look !== 'plain' && look !== 'cards' && 'border-b border-line' : cx('[&>*]:bg-panel', !boxed && look !== 'grid' && '[&>*:first-child]:rounded-s-lg [&>*:last-child]:rounded-e-lg'))}>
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
                  <th key={h.id} scope="col" aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : 'none'} data-column={h.column.id} style={pinStyle(h.column)} className={cx('px-3 py-2 font-[450]', pinned ? pinLook(h.column) : 'relative', pinned && 'bg-panel', dropLook(h.column.id))}>
                    <span className={cx('flex items-center gap-1', c?.number && 'justify-end')}>
                      <button type="button" onPointerDown={pickUp(h.column.id)} onClick={() => h.column.toggleSorting()} className={cx('flex min-w-0 items-center gap-1 rounded select-none hover:text-ink', drag && 'cursor-grabbing', sorted && 'font-[560] text-ink', c?.number && 'flex-row-reverse')}>
                        <span className="truncate">{c?.header}</span>
                        {sorted === 'asc' ? <CaretUpIcon size={12} weight="bold" aria-hidden className="shrink-0" /> : <CaretDownIcon size={12} weight="bold" aria-hidden className={cx('shrink-0', !sorted && 'opacity-0')} />}
                      </button>
                      {c?.filter && <span className={cx('shrink-0', !c.number && 'ms-auto')}>{filterFor(c)}</span>}
                      {adjust && (
                        <span className={cx('shrink-0', !c?.number && !c?.filter && 'ms-auto')}>
                          <Menu
                            align="end"
                            trigger={<Button look="quiet" size="small" icon className="-my-1" aria-label={`Options for ${c?.header}`}><DotsThreeVerticalIcon weight="bold" aria-hidden /></Button>}
                            entries={[
                              { label: 'Sort up', icon: <ArrowUpIcon />, run: () => h.column.toggleSorting(false) },
                              { label: 'Sort down', icon: <ArrowDownIcon />, run: () => h.column.toggleSorting(true) },
                              'line',
                              { label: 'Move towards the start', icon: <ArrowLeftIcon className="rtl:-scale-x-100" />, disabled: !!pinned || free[0] === h.column.id, run: () => place(h.column.id, free[free.indexOf(h.column.id) - 1] ?? '', false) },
                              { label: 'Move towards the end', icon: <ArrowRightIcon className="rtl:-scale-x-100" />, disabled: !!pinned || free.at(-1) === h.column.id, run: () => place(h.column.id, free[free.indexOf(h.column.id) + 1] ?? '', true) },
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
            {!blank && body.map((row, i) => {
              const on = !!picked[row.id]
              const stripe = look === 'striped' && i % 2 === 0
              const colour = tint?.(row.original)
              const ground = on ? 'bg-fill' : colour ? tints[colour] : stripe ? 'bg-side group-hover:bg-fill' : 'group-hover:bg-side'
              // A pinned cell covers the ones that slide under it, so it always needs a colour.
              const solid = on || colour || stripe ? ground : 'bg-panel group-hover:bg-side'
              const cell = cx(look === 'cards' ? solid : ground, look === 'striped' && !boxed && 'first:rounded-s-md last:rounded-e-md')
              return (
                <tr key={row.id} data-move={row.id} className="group">
                  {actions && (
                    <td className={cx(pad, cell, pins.start.length > 0 && cx('sticky start-0 z-1', solid))}>
                      <Checkbox aria-label={`Select ${nameRow(row.original)}`} checked={on} onCheckedChange={(next) => row.toggleSelected(next)} />
                    </td>
                  )}
                  {row.getVisibleCells().map((c) => (
                    <td key={c.id} style={pinStyle(c.column)} className={cx('truncate', pad, cell, dropLook(c.column.id), byId.get(c.column.id)?.number && 'text-end tabular-nums', c.column.getIsPinned() && cx(pinLook(c.column), solid))}>
                      <table.FlexRender cell={c} />
                    </td>
                  ))}
                  {adjust && <td className={cell} />}
                </tr>
              )
            })}
            {blank && <tr><td colSpan={many} className="px-3">{blank}</td></tr>}
          </tbody>
        </table>
      </div>
      )}
      {!waiting && !retry && found.length > smallest && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <p role="status" className="text-ink-2">{count(at * size + 1)} to {count(Math.min((at + 1) * size, found.length))} of {count(found.length)}</p>
            {sizes && <Select hideLabel size="small" label="Rows on a page" className="w-32" value={String(size)} onChange={(n) => { setSize(Number(n)); setPage(Math.floor((at * size) / Number(n))) }} options={sizes.map((n) => ({ value: String(n), label: `${n} on a page` }))} />}
          </div>
          {pages > 1 && <Pagination label={`${label}, pages`} page={at + 1} pages={pages} onChange={(n) => setPage(n - 1)} />}
        </div>
      )}
    </div>
  )
}
