import { ArrowDownIcon, ArrowLeftIcon, ArrowLineLeftIcon, ArrowLineRightIcon, ArrowRightIcon, ArrowsDownUpIcon, ArrowUpIcon, CaretDownIcon, CaretRightIcon, CaretUpIcon, DotsThreeVerticalIcon, DownloadSimpleIcon, EyeSlashIcon, ListIcon, MagnifyingGlassIcon, PushPinSlashIcon, SquaresFourIcon, TableIcon, UploadSimpleIcon } from '@phosphor-icons/react'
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
import { type CSSProperties, Fragment, type PointerEvent as ReactPointerEvent, type ReactElement, type ReactNode, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { saveBlob, saveFile, toCsv } from '@/lib/csv'
import { cx } from '@/lib/cx'
import { shortDate, todayIso } from '@/lib/dates'
import { type Filter, type Filters, passes } from '@/lib/filters'
import { count } from '@/lib/format'
import { locale, tr } from '@/lib/i18n'
import { useMoves } from '@/lib/motion'
import { type Paint, rangeOf } from '@/lib/paint'
import { countRules, meets, newGroup, newRule, type RuleGroup } from '@/lib/rules'
import { useSettings } from '@/lib/settings'
import { swallowClick } from '@/lib/swallow-click'
import { ArrangedRow, ArrangeRows, type RowGrip } from './arrange-rows'
import { Empty } from './bits'
import { ColumnBox } from './column-box'
import { Button, type ButtonProps } from './button'
import { Checkbox } from './checkbox'
import { ColumnFilter, FilterTags } from './column-filter'
import { type Export, ExportWindow } from './export-window'
import { TextField } from './field'
import { FilterBox } from './filter-box'
import { Menu, type MenuEntry } from './menu'
import { Painted, PaintKey, Spread } from './painted'
import { Failed } from './panel'
import { RuleBuilder } from './rule-builder'
import { Segments } from './segments'
import { Bone, Loading } from './skeleton'
import { NamedSelect, side, TableFoot, TableTop, tableBox } from './table-box'
import { type TableView, TableViews } from './table-views'
import { toast } from './toast'

export type { TableView }

export type Column<T> = {
  id: string
  header: string
  /** What to sort, search and export. */
  value: (row: T) => string | number
  /** How to draw it. The value itself is used when this is left out. `inOrder` gives every row that matches, as sorted now. */
  cell?: (row: T, inOrder: () => T[]) => ReactNode
  /** Lines numbers up on the far side. */
  number?: boolean
  width?: number
  /** The width on a phone, when that is another one. */
  small?: number
  /** Hidden at first. People can turn it on. */
  hidden?: boolean
  /** Always in view. Its tick in the column box is grey. */
  always?: boolean
  /** Holds buttons, so it can't be sorted and its header is only read aloud. */
  buttons?: boolean
  /** Adds a field to the filter box: words, numbers, dates, or choices from what the rows hold. */
  filter?: Filter['kind']
  /** What the filter looks at, when that isn't `value`. */
  filterBy?: (row: T) => string | number
  /** How a filter or a total writes a value, such as an amount of money. */
  write?: (value: string | number) => string
  /** Adds the column up at the bottom, and under every group. */
  sum?: 'total' | 'average'
  /** Colours the cell by its number: `byAmount`, `byTarget`, `byRules`, `asBar` or `byChange` from `@/lib/paint`. */
  paint?: Paint<T>
  /** Shows the lowest, average and highest number at the bottom. Leave it off the first column, which names those rows. */
  stats?: boolean
  /** Draws a tiny chart in the heading of how the numbers are spread. */
  spread?: boolean
  /** What an exported file holds, when that isn't `value`. */
  file?: (row: T) => string | number
  /** What to gather rows by, when that isn't `value`. A date could give its month. */
  groupBy?: (row: T) => string
}

export type TableLook = {
  /** `cards` puts every row in a box of its own. */
  look?: 'lines' | 'striped' | 'grid' | 'plain' | 'cards'
  height?: 'compact' | 'normal' | 'roomy'
  /** Grey in a box, and plain without one, unless you choose. */
  heading?: 'plain' | 'grey' | 'black'
  /** `box` holds the title, tools, rows and pages together. Use `open` inside a panel or a window, which are boxes already. */
  frame?: 'box' | 'open'
}

type Props<T> = TableLook & {
  label: string
  /** A heading in the box, with a line about it and the main button. */
  title?: string
  about?: ReactNode
  add?: ReactNode
  /** The table is what the page is about, so the title is the page's heading. */
  main?: boolean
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
  /** Adds an export button, and names the file. It asks for Excel, CSV, PDF or a copy, and which columns. */
  file?: string
  /** Adds an import button. It gets the button, so hand that to your `ImportWindow` as its `trigger`. */
  importer?: (button: ReactElement) => ReactNode
  /** How import and export look: only an icon, or an icon with its word. */
  fileButtons?: 'icons' | 'words'
  /** Where import and export sit: in a row of their own, or at the start of the row with the search. */
  filePlace?: 'row' | 'tools'
  /** Puts a funnel in every heading too, for columns that have a `filter`. */
  headFilters?: boolean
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
  /** Adds "More rules" to the filter box, with "and" and "or". `today` is what "the last 7 days" counts from. */
  rules?: boolean | { today: string }
  /** The columns that people can group by. */
  groups?: string[]
  /** Lets people drag rows into their own order. Gets every row, in the new order. */
  onArrange?: (rows: T[]) => void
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
const compare = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }).compare

const numbers = <T,>(c: Column<T>, rows: T[]) => rows.map(c.value).filter((v) => typeof v === 'number')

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
    { '--panel': 'var(--ground)', '--act': 'var(--text)', '--on-act': 'var(--ground)', '--ink': 'var(--text)', '--focus': 'var(--text)', '--ink-2': 'var(--text)', '--ink-3': 'var(--text)', '--edge': 'color-mix(in srgb, var(--text) 60%, var(--ground))', '--line': 'color-mix(in srgb, var(--text) 30%, var(--ground))', '--fill': 'color-mix(in srgb, var(--text) 18%, var(--ground))' },
  ],
}

const Bars = () => <svg aria-hidden viewBox="0 0 18 18" fill="currentColor"><rect x="1.5" y="3" width="4" height="12" rx="1" /><rect x="7" y="3" width="4" height="12" rx="1" /><rect x="12.5" y="3" width="4" height="12" rx="1" /></svg>

/** Import and export. `rest` lets a window use it as its trigger. */
const FileButton = ({ label, words, children, ...rest }: Omit<ButtonProps, 'look' | 'icon'> & { label: string; words?: boolean }) =>
  words ? <Button look="secondary" {...rest}>{children} {label}</Button> : <Button look="secondary" icon aria-label={label} title={label} {...rest}>{children}</Button>

/** Keeps a cell in place when the columns are written anew, so its buttons keep their focus. */
const Drawn = ({ draw }: { draw: () => ReactNode }) => draw()

const narrow = '(max-width: 40rem)'
/** Columns grow with the text size people choose. */
const rem = (px: number) => `${px / 16}rem`
const watch = (tell: () => void) => {
  const query = matchMedia(narrow)
  query.addEventListener('change', tell)
  return () => query.removeEventListener('change', tell)
}

export function DataTable<T extends object>({ label, rows, columns, getId, nameRow = getId, search, pageSize = 10, sizes, sort, actions, choose, adjust, file, filters: extra, empty = tr('Nothing here yet.'), look = 'lines', height = 'normal', heading: head, frame = 'box', title, about, add, main, tint, views, onViews, card, line, rules, groups, onArrange, importer, fileButtons, filePlace = 'row', headFilters, waiting, retry }: Props<T>) {
  const [{ dir }] = useSettings()
  // Rows in boxes of their own don't sit in another one.
  const boxed = frame === 'box' && look !== 'cards'
  const heading = head ?? (boxed ? 'grey' : 'plain')
  // A view leaves out what it doesn't mind, and the table's own settings fill it in.
  const settle = (v: Omit<TableView, 'name'>) => ({
    words: v.words ?? '', filters: v.filters ?? {}, sort: v.sort ? { id: v.sort.id, desc: !!v.sort.desc } : sort && { id: sort.id, desc: !!sort.desc },
    hidden: (v.hidden ?? columns.filter((c) => c.hidden).map((c) => c.id)).filter((id) => !columns.some((c) => c.id === id && c.always)), order: v.order ?? columns.map((c) => c.id), rules: v.rules, group: v.group,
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
  const [pins, setPins] = useState<ColumnPinningState>(() => ({ start: [], end: columns.filter((c) => c.buttons).map((c) => c.id) }))

  const small = useSyncExternalStore(watch, () => matchMedia(narrow).matches)
  const smallest = Math.min(size, ...(sizes ?? []))
  const [chosenAs, setAs] = useState<'table' | 'cards' | 'list'>()
  const as = !card && !line ? 'table' : (chosenAs ?? (small ? (card ? 'cards' : 'list') : 'table'))
  const [asRules, setAsRules] = useState<RuleGroup | undefined>(start.rules)
  const [writing, setWriting] = useState(false)
  const [group, setGroup] = useState(start.group)
  // Long lists start with the groups closed. This holds the ones someone has turned the other way.
  const [turned, setTurned] = useState<string[]>([])
  const shut = rows.length > 50
  const [exporting, setExporting] = useState(false)
  const today = typeof rules === 'object' ? rules.today : todayIso()
  const kindOf = (id: string) => columns.find((c) => c.id === id)?.filter
  const ruled = countRules(asRules, kindOf)

  const defs = useMemo(() => {
    const helper = createColumnHelper<typeof features, T>()
    return helper.columns(
      columns.map((c) =>
        helper.accessor((row) => c.value(row), {
          id: c.id, header: c.header, size: (small && c.small) || (c.width ?? 150), minSize: 80, maxSize: 480, sortDescFirst: !!c.number,
          sortFn: (a, b) => {
            const [x, y] = [c.value(a.original), c.value(b.original)]
            return typeof x === 'number' && typeof y === 'number' ? x - y : compare(String(x), String(y))
          },
        }),
      ),
    )
  }, [columns, small])

  const find = (words: string, asked: Filters, asRules?: RuleGroup) => {
    const parts = words.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const on = columns.flatMap((c) => (asked[c.id] ? [{ by: c.filterBy ?? c.value, f: asked[c.id] as Filter }] : []))
    const looked = new Map(columns.map((c) => [c.id, c.filterBy ?? c.value]))
    const left = asRules && countRules(asRules, kindOf) ? rows.filter((r) => meets(asRules, { kind: kindOf, value: (id) => looked.get(id)?.(r) ?? '', today })) : rows
    return parts.length || on.length ? left.filter((r) => on.every(({ by, f }) => passes(by(r), f)) && parts.every((p) => columns.some((c) => String(c.value(r)).toLowerCase().includes(p)))) : left
  }
  const found = useMemo(() => find(words, asked, asRules), [rows, words, asked, asRules, columns])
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
    setAsRules(next.rules)
    setGroup(next.group)
    setTurned([])
    ask(next.filters)
  }
  const now = { words, filters: asked, sort: sorting[0], hidden: columns.filter((c) => !shown[c.id]).map((c) => c.id), order, rules: ruled ? asRules : undefined, group }
  const text = (v: ReturnType<typeof settle>) => JSON.stringify([v.words.trim(), columns.map((c) => v.filters[c.id] ?? 0), v.sort, columns.map((c) => v.hidden.includes(c.id)), v.order, v.rules, v.group])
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
    state: { sorting, rowSelection: picked, columnVisibility: shown, columnPinning: pins, columnOrder: order, pagination: group && as === 'table' ? { pageIndex: 0, pageSize: Math.max(rows.length, 1) } : { pageIndex: at, pageSize: size } },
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
  const many = heads.length + (actions ? 1 : 0) + (adjust ? 1 : 0) + (onArrange ? 1 : 0)
  const grip = onArrange ? (boxed ? 60 : 44) : 0
  const box = actions ? (boxed && !onArrange ? 56 : 44) : 0
  const tick = box + grip
  // The last column gives room to the edge of the box.
  const last = boxed ? 12 : 0

  const pinStyle = (column: TableColumn<typeof features, T, unknown>) => {
    const side = column.getIsPinned()
    return side === 'start' ? { insetInlineStart: column.getStart('start') + tick } : side === 'end' ? { insetInlineEnd: column.getAfter('end') } : undefined
  }
  const pinLook = (column: TableColumn<typeof features, T, unknown>) => {
    const side = column.getIsPinned()
    // Buttons stay in reach while the other columns slide under them.
    return side && cx('sticky z-1', !byId.get(column.id)?.buttons && (side === 'start' ? 'border-e border-line' : 'border-s border-line'))
  }
  const sorted = table.getSortedRowModel().rows
  const save = async ({ format, which, columns: want, between }: Export) => {
    const seen = want.flatMap(({ id, name }) => { const c = byId.get(id); return c ? [{ c, name }] : [] })
    const list = which === 'all' ? rows : sorted.map((r) => r.original).filter((r) => which === 'found' || picked[getId(r)])
    const name = file ?? 'table'
    const heads = seen.map((s) => s.name)
    const values = list.map((r) => seen.map(({ c }) => (c.file ?? c.value)(r)))
    // Paper has no formats, so numbers and days are written out the way people read them.
    const written = () => values.map((row) => row.map((v, i) => {
      const c = seen[i]?.c
      return c?.write && !c.file && v !== '' ? c.write(v) : typeof v === 'number' ? count(v) : /^\d{4}-\d{2}-\d{2}$/.test(v) ? shortDate(v) : v
    }))
    try {
      if (format === 'copy') {
        await navigator.clipboard.writeText([heads, ...values].map((r) => r.map((v) => String(v).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n'))
        toast(list.length === 1 ? tr('1 row copied') : tr('{n} rows copied', { n: count(list.length) }))
      } else if (format === 'pdf') {
        const { printTable } = await import('@/lib/print')
        const ends = seen.map(({ c }) => !!c.number)
        if (!(await printTable({ title: title ?? label, about: tr('{n} rows, {day}', { n: count(list.length), day: shortDate(todayIso()) }), heads, rows: written(), ends }, name))) toast(tr('Printing is blocked here'), { bad: true, detail: tr('Open the app in its own tab and try again.') })
      } else if (format === 'excel') {
        const { toXlsx } = await import('@/lib/xlsx')
        saveBlob(`${name}.xlsx`, await toXlsx(title ?? label, [heads, ...values]))
      } else saveFile(`${name}.csv`, toCsv([heads, ...values], between))
    } catch {
      toast(format === 'copy' ? tr('The browser blocked copying') : tr('The file couldn’t be made'), { bad: true, detail: tr('Nothing has changed. Try again.') })
    }
  }

  // Groups show every row they hold, so there are no pages while they are on.
  const by = group && as === 'table' ? byId.get(group) : undefined
  const groupOf = (r: T) => (by ? (by.groupBy?.(r) ?? by.write?.(by.value(r)) ?? tr(String(by.value(r)))) : '')
  const gathered = by && [...Map.groupBy(sorted, (r) => groupOf(r.original))].sort(([, a], [, b]) => {
    if (sorting[0]?.id === by.id || !a[0] || !b[0]) return 0
    const [x, y] = [by.value(a[0].original), by.value(b[0].original)]
    return typeof x === 'number' && typeof y === 'number' ? x - y : compare(String(x), String(y))
  })
  // The scale comes from every row, so a colour means the same after a search.
  const ranges = useMemo(() => new Map(columns.filter((c) => c.paint).map((c) => [c.id, rangeOf(numbers(c, rows))])), [columns, rows])
  const lookOf = (id: string, r: T) => {
    const [c, range] = [byId.get(id), ranges.get(id)]
    const n = c?.value(r)
    return c?.paint && range && typeof n === 'number' ? c.paint.look(n, range, r) : undefined
  }
  const writeOf = (c: Column<T>) => (n: number) => c.write?.(n) ?? count(Math.abs(n) < 100 ? Math.round(n * 100) / 100 : Math.round(n))
  // Columns that share a scale share one line of the key.
  const keys = [...Map.groupBy(columns.flatMap((c) => {
    const range = ranges.get(c.id)
    const key = shown[c.id] && range && range.low <= range.high ? c.paint?.key?.(range, writeOf(c)) : undefined
    return key ? [{ of: c.header, key }] : []
  }), (k) => JSON.stringify(k.key)).values()].flatMap(([first, ...rest]) => (first ? [rest.length ? { key: first.key } : first] : []))
  const measured = columns.some((c) => c.stats && shown[c.id])
  const adds = columns.some((c) => c.sum && shown[c.id])
  const sumOf = (c: Column<T>, list: T[]) => {
    const all = list.reduce((n, r) => n + Number(c.value(r)), 0)
    const n = c.sum === 'average' ? all / (list.length || 1) : all
    return `${c.sum === 'average' ? tr('avg. ') : ''}${c.write?.(n) ?? count(Math.round(n * 100) / 100)}`
  }
  const arranging = !!onArrange && !sorting.length && !by && found.length === rows.length
  const visible = columns.filter((c) => shown[c.id]).length
  // Buttons aren't something to read, so they are not in the list.
  const listed = columns.filter((c) => !c.buttons)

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
    setSaid(tr('{header} is now column {seen} of {n}.', { header: byId.get(id)?.header, seen: seen.indexOf(id) + 1, n: seen.length }))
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

  const boxes = columns.filter((c) => c.filter)
  const choicesOf = (id: string) => {
    const c = byId.get(id)
    return c ? [...Map.groupBy(rows, (r) => String((c.filterBy ?? c.value)(r)))].map(([v, all]): [string, number] => [v, all.length]).sort((a, b) => compare(a[0], b[0])) : []
  }
  const filterFor = (c: Column<T>, named?: boolean) => (
    <ColumnFilter
      key={c.id} column={c} named={named} value={asked[c.id]}
      onChange={(f) => ask(Object.fromEntries([...Object.entries(asked).filter(([id]) => id !== c.id), ...(f ? [[c.id, f] as const] : [])]))}
      choices={() => choicesOf(c.id)}
    />
  )
  const clearAll = () => {
    setWords('')
    setAsRules(undefined)
    ask({})
  }
  const asking = !!words || ruled > 0 || Object.keys(asked).length > 0
  // Takes the place of the rows while there are none to show.
  const blank = retry ? <Failed what={label} retry={retry} />
    : waiting ? <Loading what={label.toLowerCase()} className="grid gap-5 py-4">{Array.from({ length: Math.min(size, 8) }, (_, i) => <Bone key={i} className={cx('h-4', ['w-11/12', 'w-4/5', 'w-full'][i % 3])} />)}</Loading>
    : body.length ? undefined
    : rows.length ? <Empty title={tr('Nothing matches')} action={asking && <Button look="secondary" size="small" onClick={clearAll}>{ruled || Object.keys(asked).length ? tr('Clear search and filters') : tr('Clear search')}</Button>} />
    : <Empty title={empty} />
  const pad = boxed && height === 'normal' ? 'px-3 py-3.5' : heights[height]

  const drawRow = (row: (typeof body)[number], i: number, held?: RowGrip) => {
    const on = !!picked[row.id]
    const stripe = look === 'striped' && i % 2 === 0
    const colour = tint?.(row.original)
    const ground = on ? 'bg-fill' : colour ? tints[colour] : stripe ? 'bg-side group-hover:bg-fill' : 'group-hover:bg-side'
    // A pinned cell covers the ones that slide under it, so it always needs a colour.
    const solid = on || colour || stripe ? ground : 'bg-panel group-hover:bg-side'
    const cell = cx(look === 'cards' ? solid : ground, look === 'striped' && !boxed && 'first:rounded-s-md last:rounded-e-md')
    return (
      <tr key={row.id} ref={held?.ref} style={held?.style} data-move={held ? undefined : row.id} className={cx('group', held?.className)}>
        {held && <td className={cx('ps-2', cell)}>{held.handle}</td>}
        {actions && (
          <td className={cx(pad, cell, pins.start.length > 0 && cx('sticky start-0 z-1', solid))}>
            <Checkbox aria-label={tr('Select {original}', { original: nameRow(row.original) })} checked={on} onCheckedChange={(next) => row.toggleSelected(next)} />
          </td>
        )}
        {row.getVisibleCells().map((c) => {
          const painted = lookOf(c.column.id, row.original)
          const from = byId.get(c.column.id)
          const end = from?.number
          const drawn = () => {
            const value = c.getValue()
            return from?.cell?.(row.original, () => table.getSortedRowModel().rows.map((r) => r.original)) ?? (typeof value === 'number' ? count(value) : String(value ?? ''))
          }
          return (
          <td key={c.id} style={painted?.ground ? { ...pinStyle(c.column), background: painted.ground } : pinStyle(c.column)} className={cx('truncate', pad, cell, dropLook(c.column.id), end && 'text-end tabular-nums', c.column.getIsPinned() && cx(pinLook(c.column), solid))}>
            {painted ? <Painted look={painted} end={end}><Drawn draw={drawn} /></Painted> : <Drawn draw={drawn} />}
          </td>
          )
        })}
        {adjust && <td className={cell} />}
      </tr>
    )
  }

  const pager = !waiting && !retry && !by && found.length > 0 && (found.length > smallest || (boxed && !!(search || sizes)))

  const fileTools = (importer || file) && (
    <div role="group" aria-label={tr('Import and export')} className="flex flex-wrap gap-2">
      {importer?.(<FileButton words={fileButtons === 'words'} label={tr('Import')}><UploadSimpleIcon aria-hidden weight="bold" /></FileButton>)}
      {file && <FileButton words={fileButtons === 'words'} label={tr('Export')} onClick={() => setExporting(true)}><DownloadSimpleIcon aria-hidden weight="bold" /></FileButton>}
    </div>
  )

  const drawn = (
    <div className="min-w-0">
      <p role="status" className="sr-only">{said}</p>
      <div className={boxed ? tableBox : undefined}>
      {title && <TableTop {...{ title, about, add, main }} />}
      {boxed && filePlace === 'row' && fileTools && <div className={cx('flex justify-end py-2.5', side)}>{fileTools}</div>}
      {views && (
        <TableViews
          className={boxed ? cx('py-2.5 sm:px-4', 'px-2') : undefined}
          label={label} views={views} at={view} changed={!!opened && text(settle(now)) !== text(settle(opened))} now={now} onOpen={open}
          countOf={(v) => find(v.words ?? '', v.filters ?? {}, v.rules).length}
          onSave={onViews && ((next, to) => { onViews(next); if (to) open(to) })}
        />
      )}
      {(search || extra || choose || (file && !boxed) || (fileTools && filePlace === 'tools') || actions || card || line || boxes.length > 0 || groups) && (
        <div className={cx('flex flex-wrap items-center gap-2', boxed ? cx('min-h-16 py-3', side) : 'min-h-10 pb-4')}>
          {actions && chosen.length ? (
            <div role="group" aria-label={tr('Actions for ticked rows')} className="flex flex-1 flex-wrap items-center gap-2">
              <span role="status" className="me-2 font-[560]">{tr('{n} selected', { n: chosen.length })}</span>
              {actions(chosen, clear)}
              {file && <Button look="secondary" onClick={() => setExporting(true)}><DownloadSimpleIcon aria-hidden />{tr('Export')}</Button>}
              <Button look="quiet" onClick={clear}>{tr('Clear')}</Button>
            </div>
          ) : (
            <>
              {boxed && filePlace === 'tools' && fileTools}
              {groups && as === 'table' && <NamedSelect label={tr('Group by')} className="w-36" value={group ?? 'none'} onChange={(id) => { setGroup(id === 'none' ? undefined : id); setTurned([]) }} options={[{ value: 'none', label: tr('None') }, ...groups.map((id) => ({ value: id, label: byId.get(id)?.header ?? id }))]} />}
              {extra}
              {headFilters && as !== 'table' && boxes.map((c) => filterFor(c, true))}
              <span className="ms-auto flex flex-wrap items-center gap-1 max-sm:w-full">
                {search && (
                  <TextField
                    hideLabel
                    className="me-1 min-w-40 flex-1 sm:w-64 sm:flex-none"
                    label={tr('Search {label}', { label: label.toLowerCase() })}
                    placeholder={search}
                    before={<MagnifyingGlassIcon aria-hidden />}
                    value={words}
                    onValueChange={(v) => {
                      setWords(v)
                      setPage(0)
                    }}
                  />
                )}
                {boxes.length > 0 && (
                  <FilterBox
                    columns={boxes} value={asked} onChange={ask} on={ruled + Object.keys(asked).length} choices={(id) => choicesOf(id).map(([v]) => v)}
                    onReset={() => { setAsRules(undefined); setWriting(false); ask({}) }}
                    more={rules ? () => {
                      const first = boxes[0]
                      if (!asRules?.rules.length && first?.filter) setAsRules(newGroup([newRule(first.id, first.filter)]))
                      setWriting(true)
                    } : undefined}
                  />
                )}
                {as !== 'table' && (
                  <Menu
                    align="end"
                    trigger={<Button look="secondary" className="h-10"><ArrowsDownUpIcon aria-hidden /> {tr('Sort')}</Button>}
                    entries={[
                      ...columns.filter((c) => !c.buttons).map((c): MenuEntry => ({ label: c.header, checked: sorting[0]?.id === c.id, run: () => setSorting([{ id: c.id, desc: !!c.number }]) })),
                      'line',
                      { label: tr('Going up'), checked: !!sorting[0] && !sorting[0].desc, run: () => setSorting(([s]) => (s ? [{ ...s, desc: false }] : [])) },
                      { label: tr('Going down'), checked: !!sorting[0]?.desc, run: () => setSorting(([s]) => (s ? [{ ...s, desc: true }] : [])) },
                    ]}
                  />
                )}
                {choose && as === 'table' && (
                  <ColumnBox
                    columns={listed} shown={listed.filter((c) => shown[c.id]).map((c) => c.id)}
                    start={listed.filter((c) => !(opened?.hidden ?? columns.filter((o) => o.hidden).map((o) => o.id)).includes(c.id)).map((c) => c.id)}
                    onChange={(ids) => setShown((s) => ({ ...s, ...Object.fromEntries(listed.map((c) => [c.id, !!c.always || ids.includes(c.id)])) }))}
                    trigger={<Button look="quiet" icon className="h-10 text-ink-2!" aria-label={tr('Columns')} title={tr('Columns')}><Bars /></Button>}
                  />
                )}
                {file && !boxed && <FileButton label={tr('Export')} onClick={() => setExporting(true)}><DownloadSimpleIcon aria-hidden weight="bold" /></FileButton>}
                {(card || line) && (
                  <Segments
                    icons label={tr('Show as')} value={as} onChange={setAs}
                    options={[{ value: 'table', label: tr('Table'), icon: <TableIcon /> }, ...(card ? [{ value: 'cards' as const, label: tr('Cards'), icon: <SquaresFourIcon /> }] : []), ...(line ? [{ value: 'list' as const, label: tr('List'), icon: <ListIcon /> }] : [])]}
                  />
                )}
              </span>
            </>
          )}
        </div>
      )}
      {exporting && <ExportWindow label={label} columns={columns.filter((c) => !c.buttons)} start={table.getVisibleLeafColumns().map((c) => c.id).filter((id) => !byId.get(id)?.buttons)} rows={{ ticked: chosen.length, found: found.length, all: rows.length }} onSave={(chosen) => void save(chosen)} onClose={() => setExporting(false)} />}
      {rules && writing && (
        <div className={boxed ? cx('bg-side py-4', side) : 'mb-4 rounded-xl bg-side p-4 ring-1 ring-line'}>
          <RuleBuilder columns={columns} today={today} value={asRules ?? newGroup()} onChange={(next) => { setAsRules(next); setPage(0) }} choices={(id) => choicesOf(id).map(([v]) => v)} />
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
            <p role="status" className="text-ink-2">{tr('{n} of {n2} match', { n: count(found.length), n2: count(rows.length) })}</p>
            <div className="flex gap-2"><Button look="quiet" size="small" disabled={!asRules?.rules.length} onClick={() => { setAsRules(newGroup()); setPage(0) }}>{tr('Clear')}</Button><Button look="secondary" size="small" onClick={() => setWriting(false)}>{tr('Done')}</Button></div>
          </div>
        </div>
      )}
      {onArrange && (sorting.length > 0 || by || found.length < rows.length) && (
        <p className={cx('flex flex-wrap items-center gap-x-3 gap-y-1 text-ink-2', boxed ? cx('py-3', side) : 'pb-3')}>{tr('Rows can be moved again in their own order.')}<Button look="secondary" size="small" onClick={() => { setSorting([]); setGroup(undefined); clearAll() }}>{tr('Show my order')}</Button></p>
      )}
      <FilterTags className={boxed ? cx('py-3', side) : undefined} columns={columns} filters={asked} onChange={ask} />
      {as !== 'table' ? (
        blank ?? (
          <ul aria-label={label} className={as === 'cards' ? cx('grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-3', boxed && cx('py-4', side)) : cx('divide-y divide-line', !boxed && 'rounded-xl bg-panel ring-1 ring-line')}>
            {body.map((row) => {
              const colour = tint?.(row.original)
              return (
              <li key={row.id} className={cx('flex min-w-0 items-start gap-3 p-4', as === 'cards' ? 'rounded-xl ring-1 ring-line' : boxed ? 'sm:px-6' : 'first:rounded-t-xl last:rounded-b-xl', picked[row.id] ? 'bg-fill' : colour ? tints[colour] : 'bg-panel')}>
                {actions && <Checkbox aria-label={tr('Select {original}', { original: nameRow(row.original) })} checked={!!picked[row.id]} onCheckedChange={(next) => row.toggleSelected(next)} />}
                <div className="min-w-0 flex-1">{as === 'cards' && card ? card(row.original) : line?.(row.original)}</div>
              </li>
              )
            })}
          </ul>
        )
      ) : (
      <div role="region" aria-label={tr('{label}, scrolls sideways', { label })} tabIndex={0} data-sheet={look === 'cards' ? undefined : ''} className={cx('relative overflow-x-auto -outline-offset-2', boxed && 'first:rounded-t-xl last:rounded-b-xl')}>
        <table className={cx('table-fixed', looks[look], boxed ? '[&_tr>*:first-child]:ps-4 sm:[&_tr>*:first-child]:ps-6 [&_tr>*:last-child]:pe-4 sm:[&_tr>*:last-child]:pe-6 [&_tbody_tr:last-child]:border-b-0 [&_tbody_tr:last-child_td]:border-b-0' : look === 'grid' && 'border-s border-t border-line')} style={adjust ? { width: '100%', minWidth: rem(table.getTotalSize() + tick + last) } : { width: '100%', minWidth: rem(Math.min(table.getTotalSize() + tick + last, 1200)) }}>
          <caption className="sr-only">{label}</caption>
          <colgroup>
            {onArrange && <col style={{ width: grip }} />}
            {actions && <col style={{ width: box }} />}
            {heads.map((h, i) => <col key={h.id} style={{ width: rem(h.getSize() + (i === heads.length - 1 ? last : 0)) }} />)}
            {/* Takes up the spare room, so the other columns keep the width people gave them. */}
            {adjust && <col />}
          </colgroup>
          <thead style={headings[heading][0] as CSSProperties}>
            <tr style={headings[heading][1] as CSSProperties} className={cx(boxed ? 'border-b border-line text-ink [&_button]:font-[560]' : 'text-[0.8125rem] text-ink-2', heading === 'plain' ? look !== 'plain' && look !== 'cards' && 'border-b border-line' : cx('[&>*]:bg-panel', !boxed && look !== 'grid' && '[&>*:first-child]:rounded-s-lg [&>*:last-child]:rounded-e-lg'))}>
              {onArrange && <th scope="col" className="relative"><span className="sr-only">{tr('Move')}</span></th>}
              {actions && (
                <th className={cx('px-3 py-2 text-start', pins.start.length > 0 && 'sticky start-0 z-2 bg-panel')}>
                  <Checkbox aria-label={tr('Select this page')} checked={body.length > 0 && table.getIsAllPageRowsSelected()} indeterminate={!table.getIsAllPageRowsSelected() && body.some((r) => picked[r.id])} onCheckedChange={(on) => table.toggleAllPageRowsSelected(on)} />
                </th>
              )}
              {heads.map((h) => {
                const c = byId.get(h.column.id)
                const sorted = h.column.getIsSorted()
                const pinned = h.column.getIsPinned()
                if (c?.buttons) return <th key={h.id} scope="col" style={pinStyle(h.column)} className={cx('bg-panel px-3 py-2', pinLook(h.column))}><span className="sr-only">{c.header}</span></th>
                return (
                  <th key={h.id} scope="col" aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : 'none'} data-column={h.column.id} style={pinStyle(h.column)} className={cx('px-3 py-2 font-[450]', pinned ? pinLook(h.column) : 'relative', pinned && 'bg-panel', dropLook(h.column.id))}>
                    <span className={cx('flex items-center gap-1', c?.number && 'justify-end')}>
                      <button type="button" onPointerDown={pickUp(h.column.id)} onClick={() => h.column.toggleSorting()} className={cx('flex min-w-0 items-center gap-1 rounded select-none hover:text-ink', drag && 'cursor-grabbing', sorted && 'font-[560] text-ink', c?.number && 'flex-row-reverse')}>
                        <span className={cx('min-w-0 leading-tight whitespace-normal', c?.number ? 'text-end' : 'text-start')}>{c?.header}</span>
                        {sorted === 'asc' && <CaretUpIcon size={12} weight="bold" aria-hidden className="shrink-0" />}
                        {sorted === 'desc' && <CaretDownIcon size={12} weight="bold" aria-hidden className="shrink-0" />}
                      </button>
                      {headFilters && c?.filter && <span className={cx('shrink-0', !c.number && 'ms-auto')}>{filterFor(c)}</span>}
                      {adjust && (
                        <span className={cx('shrink-0', !c?.number && !c?.filter && 'ms-auto')}>
                          <Menu
                            align="end"
                            trigger={<Button look="quiet" size="small" icon className="-my-1" aria-label={tr('Options for {header}', { header: c?.header })}><DotsThreeVerticalIcon weight="bold" aria-hidden /></Button>}
                            entries={[
                              { label: tr('Sort up'), icon: <ArrowUpIcon />, run: () => h.column.toggleSorting(false) },
                              { label: tr('Sort down'), icon: <ArrowDownIcon />, run: () => h.column.toggleSorting(true) },
                              'line',
                              { label: tr('Move towards the start'), icon: <ArrowLeftIcon className="rtl:-scale-x-100" />, disabled: !!pinned || free[0] === h.column.id, run: () => place(h.column.id, free[free.indexOf(h.column.id) - 1] ?? '', false) },
                              { label: tr('Move towards the end'), icon: <ArrowRightIcon className="rtl:-scale-x-100" />, disabled: !!pinned || free.at(-1) === h.column.id, run: () => place(h.column.id, free[free.indexOf(h.column.id) + 1] ?? '', true) },
                              { label: tr('Pin to the start'), icon: <ArrowLineLeftIcon className="rtl:-scale-x-100" />, disabled: pinned === 'start', run: () => h.column.pin('start') },
                              { label: tr('Pin to the end'), icon: <ArrowLineRightIcon className="rtl:-scale-x-100" />, disabled: pinned === 'end', run: () => h.column.pin('end') },
                              { label: tr('Unpin'), icon: <PushPinSlashIcon />, disabled: !pinned, run: () => h.column.pin(false) },
                              'line',
                              { label: tr('Hide'), icon: <EyeSlashIcon />, disabled: visible === 1 || !!c?.always, run: () => setShown((s) => ({ ...s, [h.column.id]: false })) },
                            ]}
                          />
                        </span>
                      )}
                    </span>
                    {c?.spread && !blank && <Spread values={numbers(c, found)} end={c.number} />}
                    {adjust && (
                      <span
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={tr('Width of {header}', { header: c?.header })}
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
          <tbody ref={onArrange ? undefined : moves}>
            {blank ? <tr><td colSpan={many} className="px-3">{blank}</td></tr>
              : gathered ? gathered.map(([name, list]) => {
                const open = turned.includes(name) === shut
                return (
                  <Fragment key={name}>
                    <tr className="bg-side [&>*]:py-2">
                      {tick > 0 && <td colSpan={Number(!!actions) + Number(!!onArrange)} />}
                      {heads.map((h, i) => {
                        const c = byId.get(h.column.id)
                        if (!i) return (
                          <th key={h.id} scope="row" className="px-3 text-start">
                            <button type="button" aria-expanded={open} onClick={() => setTurned(turned.includes(name) ? turned.filter((f) => f !== name) : [...turned, name])} className="flex max-w-full items-center gap-2 rounded text-start font-[560]">
                              <CaretRightIcon size={12} weight="bold" aria-hidden className={cx('shrink-0 transition-transform duration-150', open ? 'rotate-90' : 'rtl:rotate-180')} />
                              <span className="truncate">{name || tr('Empty')}</span><span className="font-[450] text-ink-2">{list.length}</span>
                            </button>
                          </th>
                        )
                        return <td key={h.id} className="truncate px-3 text-end font-[560] tabular-nums">{c?.sum && sumOf(c, list.map((r) => r.original))}</td>
                      })}
                      {adjust && <td />}
                    </tr>
                    {open && list.map((row, i) => drawRow(row, i))}
                  </Fragment>
                )
              })
              : onArrange ? body.map((row, i) => <ArrangedRow key={row.id} id={row.id} name={nameRow(row.original)} off={!arranging}>{(held) => drawRow(row, i, held)}</ArrangedRow>)
              : body.map((row, i) => drawRow(row, i))}
          </tbody>
          {(adds || measured) && !blank && (
            <tfoot>
              {adds && <tr className="border-t border-edge font-[560]">
                {tick > 0 && <td colSpan={Number(!!actions) + Number(!!onArrange)} />}
                {heads.map((h, i) => {
                  const c = byId.get(h.column.id)
                  return i ? <td key={h.id} style={pinStyle(h.column)} className={cx('truncate px-3 py-2.5 text-end tabular-nums', h.column.getIsPinned() && cx(pinLook(h.column), 'bg-panel'))}>{c?.sum && sumOf(c, found)}</td> : <th key={h.id} scope="row" style={pinStyle(h.column)} className={cx('truncate px-3 py-2.5 text-start', h.column.getIsPinned() && cx(pinLook(h.column), 'bg-panel'))}>{tr('All {n}', { n: count(found.length) })}</th>
                })}
                {adjust && <td />}
              </tr>}
              {measured && ([['low', tr('Lowest')], ['mean', tr('Average')], ['high', tr('Highest')]] as const).map(([which, name], at) => (
                <tr key={which} className={cx(!at && 'border-t border-edge', '[&>*]:px-3 [&>*]:py-1.5', !at && '[&>*]:pt-2.5')}>
                  {tick > 0 && <td colSpan={Number(!!actions) + Number(!!onArrange)} />}
                  {heads.map((h, i) => {
                    const c = byId.get(h.column.id)
                    const pin = cx(h.column.getIsPinned() && cx(pinLook(h.column), 'bg-panel'))
                    if (!i) return <th key={h.id} scope="row" style={pinStyle(h.column)} className={cx('truncate text-start font-[450] text-ink-2', pin)}>{name}</th>
                    const all = c?.stats ? numbers(c, found) : []
                    const { low, high } = rangeOf(all)
                    return <td key={h.id} style={pinStyle(h.column)} className={cx('truncate tabular-nums', c?.number && 'text-end', pin)}>{c && all.length > 0 && writeOf(c)({ low, high, mean: all.reduce((a, b) => a + b, 0) / all.length }[which])}</td>
                  })}
                  {adjust && <td />}
                </tr>
              ))}
            </tfoot>
          )}
        </table>
      </div>
      )}
      {as === 'table' && !blank && keys.length > 0 && <div className={boxed ? cx('pb-3', side) : undefined}><PaintKey parts={keys} /></div>}
      {pager && (
        <div className={boxed ? cx('py-3.5', side) : 'pt-4'}>
          <TableFoot label={label} page={at + 1} size={size} n={found.length} onPage={(n) => setPage(n - 1)} sizes={sizes} onSize={(n) => { setSize(n); setPage(Math.floor((at * size) / n)) }} />
        </div>
      )}
      </div>
    </div>
  )
  if (!onArrange) return drawn
  return (
    <ArrangeRows
      ids={body.map((r) => r.id)}
      nameOf={(id) => { const row = rows.find((r) => getId(r) === id); return row ? nameRow(row) : '' }}
      onMove={(id, over) => {
        const from = rows.findIndex((r) => getId(r) === id)
        const moved = rows[from]
        if (moved) onArrange(rows.toSpliced(from, 1).toSpliced(rows.findIndex((r) => getId(r) === over), 0, moved))
      }}
    >
      {drawn}
    </ArrangeRows>
  )
}
