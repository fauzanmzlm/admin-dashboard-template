import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { orders } from '@/demo/data'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { count, day, money, price } from '@/lib/format'
import { NumberCell, NumberHead, Table } from '@/ui/table'
import { flag, type Page, pick, props } from '../types'

type Look = 'lines' | 'striped' | 'boxed'

function Prices({ look, dense }: { look: Look; dense: boolean }) {
  return (
    <Table caption="Price list" look={look} dense={dense}>
      <thead><tr><th scope="col">Tile</th><th scope="col">Fired at</th><NumberHead>Each</NumberHead></tr></thead>
      <tbody>
        {tileIds.map((id) => <tr key={id}><td>{tiles[id].name}</td><td>{count(tiles[id].heat)} °C</td><NumberCell>{price(tiles[id].price)}</NumberCell></tr>)}
      </tbody>
    </Table>
  )
}

export const page: Page = {
  when: 'Use a table when people compare rows, or look one thing up by another. To show a few facts about one thing, a list of pairs is easier to read.',
  bench: {
    controls: [pick('look', 'Look', ['lines', 'striped', 'boxed']), flag('dense', 'Dense')],
    show: (v) => <div className="w-full max-w-md"><Prices look={v.look as Look} dense={!!v.dense} /></div>,
    code: (v) => `<Table caption="Price list"${props(v, { look: 'lines' })}>\n  <thead>\n    <tr>\n      <th scope="col">Tile</th>\n      <NumberHead>Each</NumberHead>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>Alfama arc</td>\n      <NumberCell>€5.50</NumberCell>\n    </tr>\n  </tbody>\n</Table>`,
  },
  examples: [
    { show: 'WithTotals', title: 'With totals', note: 'A line sets the total apart. Numbers line up on their last digit.', wide: true },
    { show: 'WithPictures', title: 'With pictures and states', note: 'Colour marks only the row that needs someone.', wide: true },
    { show: 'FixedHead', title: 'Heading that stays put', note: 'Scroll the rows and the heading stays in view.', wide: true },
    { show: 'Stacked', title: 'Stacks on phones', note: 'Each row turns into a short list. Make the window narrow to see it.', wide: true },
  ],
  options: [
    ['caption', 'Always needed. Screen readers use it to name the table.'],
    ['showCaption', 'Puts the caption above the table.', 'only screen readers get it'],
    ['look', 'lines, striped or boxed.', 'lines'],
    ['dense', 'Less space around each cell.'],
    ['sticky', 'Keeps the heading in view. Set a height with className too.'],
  ],
}

export function WithTotals() {
  const lines: { tile: TileId; pieces: number }[] = [{ tile: 'alfama', pieces: 1240 }, { tile: 'belem', pieces: 180 }, { tile: 'plain', pieces: 400 }]
  const sum = lines.reduce((all, l) => all + l.pieces * tiles[l.tile].price, 0)
  const tax = sum * 0.23
  return (
    <Table caption="Invoice 1048" showCaption>
      <thead><tr><th scope="col">Tile</th><NumberHead>Pieces</NumberHead><NumberHead>Each</NumberHead><NumberHead>Total</NumberHead></tr></thead>
      <tbody>
        {lines.map((l) => <tr key={l.tile}><td>{tiles[l.tile].name}</td><NumberCell>{count(l.pieces)}</NumberCell><NumberCell>{price(tiles[l.tile].price)}</NumberCell><NumberCell>{price(l.pieces * tiles[l.tile].price)}</NumberCell></tr>)}
      </tbody>
      <tfoot>
        <tr><th scope="row" colSpan={3} className="font-[450]!">VAT, 23%</th><NumberCell className="font-[450]!">{price(tax)}</NumberCell></tr>
        <tr><th scope="row" colSpan={3}>To pay</th><NumberCell>{price(sum + tax)}</NumberCell></tr>
      </tfoot>
    </Table>
  )
}

export function WithPictures() {
  return (
    <Table caption="Latest orders">
      <thead><tr><th scope="col">Customer</th><NumberHead>Pieces</NumberHead><NumberHead>Total</NumberHead><th scope="col">Payment</th></tr></thead>
      <tbody>
        {orders.slice(3, 7).map((o) => {
          const late = o.status === 'Payment late'
          return (
            <tr key={o.id}>
              <td>
                <span className="flex items-center gap-3">
                  <Tile id={o.tile} size={32} className="shrink-0 rounded-[5px]" />
                  <span><span className="block font-[560]">{o.customer}</span><span className="block text-[0.8125rem] text-ink-2">{o.city}</span></span>
                </span>
              </td>
              <NumberCell>{count(o.pieces)}</NumberCell>
              <NumberCell>{money(o.total)}</NumberCell>
              <td><span className={late ? 'flex items-center gap-1.5 whitespace-nowrap text-bad' : 'flex items-center gap-1.5 whitespace-nowrap'}>{late ? <WarningCircleIcon weight="fill" aria-hidden /> : <CheckCircleIcon weight="fill" aria-hidden className="text-good" />}{late ? '3 days late' : 'Paid'}</span></td>
            </tr>
          )
        })}
      </tbody>
    </Table>
  )
}

export function FixedHead() {
  return (
    <Table caption="Orders in December" sticky className="max-h-72">
      <thead><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Placed</th><NumberHead>Total</NumberHead></tr></thead>
      <tbody>
        {orders.slice(0, 30).map((o) => <tr key={o.id}><td>{o.id}</td><td>{o.customer}</td><td className="whitespace-nowrap">{day(o.placed)}</td><NumberCell>{money(o.total)}</NumberCell></tr>)}
      </tbody>
    </Table>
  )
}

export function Stacked() {
  const cell = 'max-sm:flex max-sm:justify-between max-sm:gap-4 max-sm:px-0! max-sm:py-0.5! max-sm:before:text-ink-2 max-sm:before:content-[attr(data-name)]'
  return (
    <Table caption="Deliveries">
      <thead className="max-sm:sr-only"><tr><th scope="col">Going to</th><th scope="col">Leaves</th><th scope="col">Carrier</th><NumberHead>Pallets</NumberHead></tr></thead>
      <tbody>
        {[['Hotel Brisa, Porto', '29 Dec', 'Own van', 4], ['Marlow & Finch, Bristol', '4 Jan', 'Rangel', 2], ['Nordhavn Bakery, Aarhus', '5 Jan', 'DSV', 1]].map(([to, leaves, carrier, pallets]) => (
          <tr key={to} className="max-sm:grid max-sm:py-3">
            <td className="font-[560] max-sm:px-0! max-sm:py-0.5!">{to}</td>
            <td data-name="Leaves" className={cell}>{leaves}</td>
            <td data-name="Carrier" className={cell}>{carrier}</td>
            <NumberCell data-name="Pallets" className={cell}>{pallets}</NumberCell>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
