import { type Order, orders } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { tiles } from '@/demo/tiles'
import { count, day, money } from '@/lib/format'
import { type Column, DataTable, type TableLook } from '@/ui/data-table'
import { flag, type Page, pick, props } from '../types'

const columns: Column<Order>[] = [
  { id: 'customer', header: 'Customer', width: 210, value: (o) => o.customer, cell: (o) => <span className="font-[560]">{o.customer}</span> },
  { id: 'tile', header: 'Tile', width: 120, value: (o) => tiles[o.tile].name },
  { id: 'placed', header: 'Placed', width: 100, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'pieces', header: 'Pieces', width: 100, value: (o) => o.pieces, cell: (o) => count(o.pieces), number: true },
  { id: 'total', header: 'Total', width: 100, value: (o) => o.total, cell: (o) => money(o.total), number: true },
  { id: 'status', header: 'Status', width: 140, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
]
const needs = (o: Order) => (o.status === 'Payment late' ? 'bad' : o.status === 'New' ? 'warn' : undefined)
const base = { columns, getId: (o: Order) => o.id }

export const page: Page = {
  when: 'Pick one style and keep it through the whole app. Lines suit most tables. Stripes help the eye across wide rows, a grid suits figures people check one by one, and cards suit a few rows that each stand alone.',
  bench: {
    controls: [
      pick('look', 'Rows', ['lines', 'striped', 'grid', 'plain', 'cards']),
      pick('height', 'Row height', ['compact', 'normal', 'roomy'], 'normal'),
      pick('heading', 'Heading', ['plain', 'grey', 'black'], 'grey'),
      pick('frame', 'Frame', ['box', 'open']),
      flag('tint', 'Colour rows that need someone'),
    ],
    show: (v) => <div className="w-full min-w-0"><DataTable {...base} columns={columns.filter((c) => c.id !== 'placed')} label="Orders in this style" rows={orders.slice(0, 7)} {...(v as TableLook)} tint={v.tint ? needs : undefined} /></div>,
    code: (v) => `<DataTable\n  label="Orders"\n  rows={orders}\n  columns={columns}\n  getId={(o) => o.id}${props({ ...v, tint: false }, { look: 'lines', height: 'normal', heading: 'grey', frame: 'box' }).replaceAll(/ (\w+=)/g, '\n  $1')}${v.tint ? "\n  tint={(o) => (o.status === 'Payment late' ? 'bad' : undefined)}" : ''}\n/>`,
  },
  examples: [
    { show: 'Ledger', title: 'For figures', note: 'A grid, low rows and a grey heading fit a lot on one screen.', wide: true },
    { show: 'Framed', title: 'Black heading', note: 'Stripes under a black heading, for a table that is the main thing on its page.', wide: true },
    { show: 'Cards', title: 'A box for each row', note: 'Room around every row. The coloured one is waiting for a payment, and its status says so too.', wide: true },
  ],
  options: [
    ['look', 'lines, striped, grid, plain or cards.', 'lines'],
    ['height', 'compact, normal or roomy.', 'normal'],
    ['heading', 'plain, grey or black.', 'grey in a box'],
    ['frame', 'box holds the title, tools, rows and pages together. Use open inside a panel or a window, which are boxes already.', 'box'],
    ['tint', 'Gets a row and gives back bad, warn or good. Say why in a column too, since not everyone sees the colour.'],
  ],
}

export function Ledger() {
  return <DataTable label="Orders as figures" look="grid" height="compact" heading="grey" rows={orders.slice(0, 40)} columns={columns} getId={(o) => o.id} pageSize={12} />
}

export function Framed() {
  return <DataTable label="Orders in a frame" look="striped" heading="black" rows={orders.slice(8, 28)} columns={columns} getId={(o) => o.id} pageSize={6} sort={{ id: 'total', desc: true }} />
}

export function Cards() {
  return <DataTable label="Orders in boxes" look="cards" height="roomy" rows={orders.slice(2, 7)} columns={columns} getId={(o) => o.id} tint={(o) => (o.status === 'Payment late' ? 'bad' : undefined)} />
}
