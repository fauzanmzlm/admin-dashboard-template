import { bestCityMonth, byCity, cityMonths, type CitySales } from '@/demo/by-city'
import { type Order, orders } from '@/demo/data'
import { deliveries, type Delivery, earnings, type Earning } from '@/demo/figures'
import { range, type RangeLine } from '@/demo/range'
import { tiles } from '@/demo/tiles'
import { count, money } from '@/lib/format'
import { asBar, byAmount, byChange, byRules, byTarget, type Paint } from '@/lib/paint'
import { type Column, DataTable } from '@/ui/data-table'
import { flag, type Page, pick } from '../types'

const last = (r: RangeLine) => r.weeks.at(-1) ?? 0
const before = (r: RangeLine) => r.weeks.at(-2) ?? 0
const name: Column<RangeLine> = { id: 'tile', header: 'Tile', width: 170, value: (r) => tiles[r.tile].name, cell: (r) => <span className="font-[560]">{tiles[r.tile].name}</span> }

const ways: Record<string, [Paint<RangeLine>, string]> = {
  'by amount': [byAmount(), 'byAmount()'],
  'against a target': [byTarget({ target: 300, close: 25 }), 'byTarget({ target: 300, close: 25 })'],
  'by rules': [byRules<RangeLine>([{ under: 150, as: 'bad', says: 'Slow' }, { over: 500, as: 'good', says: 'Selling fast' }]), "byRules([\n      { under: 150, as: 'bad', says: 'Slow' },\n      { over: 500, as: 'good', says: 'Selling fast' },\n    ])"],
  'as a bar': [asBar(), 'asBar()'],
  'number and change': [byChange({ before, good: 'up', close: 2 }), "byChange({ before: (r) => r.lastWeek, good: 'up', close: 2 })"],
}

export const page: Page = {
  when: 'Use colour when people look for the odd one out: the slow week, the empty shelf, the late payment. Colour two or three columns at most. When every cell shouts, none of them is heard.',
  bench: {
    controls: [pick('way', 'Colour', Object.keys(ways)), flag('stats', 'Lowest, average and highest', true), flag('spread', 'Tiny chart in the heading')],
    show: (v) => (
      <div className="w-full min-w-0">
        <DataTable
          key={String(v.way)} label="Tiles sold this week" rows={range} getId={(r) => r.tile} sort={{ id: 'sold', desc: true }}
          columns={[name, { id: 'sold', header: 'Sold this week', width: 150, number: true, value: last, paint: ways[String(v.way)]?.[0], stats: v.stats === true, spread: v.spread === true }]}
        />
      </div>
    ),
    code: (v) => `const columns: Column<Tile>[] = [\n  { id: 'tile', header: 'Tile', value: (r) => r.name },\n  {\n    id: 'sold', header: 'Sold this week', number: true, value: (r) => r.sold,\n    paint: ${ways[String(v.way)]?.[1]},${v.stats ? '\n    stats: true,' : ''}${v.spread ? '\n    spread: true,' : ''}\n  },\n]`,
  },
  examples: [
    { show: 'Months', title: 'The bigger, the stronger', note: 'All six months share one scale, so a colour means the same in every column. "Everywhere else" is many cities together, so it stays plain.', wide: true },
    { show: 'Targets', title: 'Above or below a target', note: 'Numbers close to the target stay plain. Fewer days is better, so there the colours turn around.', wide: true },
    { show: 'Rules', title: 'By your own rules', note: 'The first rule that fits wins. Each has an icon and words, for people who can’t tell red from green.', wide: true },
    { show: 'Bars', title: 'A bar in the cell', note: 'Losses go the other way from the same line, so one look finds them.', wide: true },
    { show: 'Moves', title: 'The number and how it moved', note: 'Small moves get no colour. Here that is anything up to 2%.', wide: true },
    { show: 'Summed', title: 'A column at a glance', note: 'Search for a customer: the lowest, average, highest and the tiny charts follow what is left.', wide: true },
  ],
  options: [
    ['paint', 'Colours the cells of a column. Take one of the five below from @/lib/paint, or write your own.'],
    ['byAmount', 'The bigger the number, the stronger the colour. from and to set the ends of the scale, colour the hue, and skip leaves some rows plain.', 'the lowest and highest row, in blue'],
    ['byTarget', 'target is the number to reach, close how near counts as reached, and good which side is the good one.', 'close 0, good up'],
    ['byRules', 'A list of rules with under, over or when, a colour in as, and words in says. Add quiet when another column already says it.'],
    ['asBar', 'A bar that grows with the number. most sets the full length.', 'the highest row'],
    ['byChange', 'before gives the earlier number, good says which way is good news, and close how many percent to leave plain.', 'no colour'],
    ['stats', 'Shows the lowest, average and highest number at the bottom.', 'off'],
    ['spread', 'Draws a tiny chart in the heading of how the numbers are spread.', 'off'],
  ],
}

const shade = byAmount<CitySales>({ from: 0, to: bestCityMonth, skip: (c) => !!c.rest })
const months: Column<CitySales>[] = [
  { id: 'city', header: 'City', width: 150, value: (c) => c.city },
  ...cityMonths.map((month, i): Column<CitySales> => ({ id: month, header: month, width: 92, number: true, value: (c) => c.sales[i] ?? 0, write: (v) => money(Number(v)), cell: (c) => money(c.sales[i] ?? 0), sum: 'total', paint: shade })),
]

export function Months() {
  return <DataTable label="Sales by city" rows={byCity} columns={months} getId={(c) => c.city} height="compact" look="plain" />
}

const targets: Column<Delivery>[] = [
  { id: 'to', header: 'Sent to', width: 170, value: (d) => d.to },
  { id: 'boxes', header: 'Boxes', width: 100, number: true, value: (d) => d.boxes },
  { id: 'days', header: 'Days on the way', width: 150, number: true, value: (d) => d.days, paint: byTarget({ target: 4, close: 0.5, good: 'down' }) },
  { id: 'whole', header: 'Arrived whole', width: 150, number: true, value: (d) => d.whole, write: (v) => `${v}%`, cell: (d) => `${d.whole}%`, paint: byTarget({ target: 98, close: 0.5 }) },
]

export function Targets() {
  return <DataTable label="Deliveries in December" rows={deliveries} columns={targets} getId={(d) => d.to} />
}

const shelves: Column<RangeLine>[] = [
  name,
  { id: 'week', header: 'Sold this week', width: 140, number: true, value: last },
  {
    id: 'stock', header: 'On the shelf', width: 150, number: true, value: (r) => r.stock,
    paint: byRules([{ under: 1000, as: 'bad', says: 'Make more now' }, { under: 2000, as: 'warn', says: 'Running low' }, { over: 4000, as: 'good', says: 'Plenty' }]),
  },
]

export function Rules() {
  return <DataTable label="Tiles on the shelf" rows={range} columns={shelves} getId={(r) => r.tile} sort={{ id: 'stock' }} />
}

const earned: Column<Earning>[] = [
  { id: 'tile', header: 'Tile', width: 150, value: (e) => tiles[e.tile].name },
  { id: 'sales', header: 'Sales', width: 170, number: true, value: (e) => e.sales, cell: (e) => money(e.sales), paint: asBar() },
  { id: 'left', header: 'Left after costs', width: 220, number: true, value: (e) => e.left, cell: (e) => money(e.left), paint: asBar() },
]

export function Bars() {
  return <DataTable label="What each tile earned" rows={earnings} columns={earned} getId={(e) => e.tile} sort={{ id: 'left', desc: true }} height="roomy" />
}

const moves: Column<RangeLine>[] = [
  name,
  { id: 'week', header: 'Sold this week', width: 150, number: true, value: last, paint: byChange({ before, good: 'up', close: 2 }) },
  { id: 'month', header: 'Last four weeks', width: 150, number: true, value: (r) => sum(r.weeks.slice(4)), paint: byChange({ before: (r) => sum(r.weeks.slice(0, 4)), good: 'up', close: 2 }) },
  { id: 'stock', header: 'On the shelf', width: 130, number: true, value: (r) => r.stock },
]
const sum = (all: number[]) => all.reduce((a, b) => a + b, 0)

export function Moves() {
  return <DataTable label="How sales moved" rows={range} columns={moves} getId={(r) => r.tile} sort={{ id: 'week', desc: true }} />
}

const measured: Column<Order>[] = [
  { id: 'customer', header: 'Customer', width: 210, value: (o) => o.customer },
  { id: 'tile', header: 'Tile', width: 130, value: (o) => tiles[o.tile].name },
  { id: 'pieces', header: 'Pieces', width: 130, number: true, value: (o) => o.pieces, cell: (o) => count(o.pieces), stats: true, spread: true },
  { id: 'total', header: 'Total', width: 130, number: true, value: (o) => o.total, write: (v) => money(Number(v)), cell: (o) => money(o.total), stats: true, spread: true, paint: byAmount() },
]

export function Summed() {
  return <DataTable label="Orders, summed up" rows={orders} columns={measured} getId={(o) => o.id} search="Customer or tile" pageSize={6} sort={{ id: 'total', desc: true }} />
}
