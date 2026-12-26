import { useRef, useState } from 'react'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { count, price } from '@/lib/format'
import { type Column, DataTable } from '@/ui/data-table'
import { EditCell, SelectCell, SwitchCell } from '@/ui/edit-cell'
import { NumberCell, NumberHead, Table } from '@/ui/table'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when people change many small values in one go, such as prices or stock. To change one row in depth, open a form instead.',
  examples: [
    { show: 'PriceList', title: 'A price list', note: 'Press a value to change it. Enter saves and moves down, Tab moves across, and Escape puts the old value back.', wide: true },
    { show: 'InTheRow', title: 'Switches and choices in the row', note: 'Each change is saved at once, and the message lets people undo it.', wide: true },
  ],
}

type Row = { tile: TileId; price: number; stock: number; low: number }
type Key = 'price' | 'stock' | 'low'
const start: Row[] = tileIds.map((tile, i) => ({ tile, price: tiles[tile].price, stock: [4120, 2650, 860, 1310, 980, 2400][i] ?? 0, low: 1000 }))
const columns: { key: Key; name: string; show: (n: number) => string; check: (n: number) => string | undefined }[] = [
  { key: 'price', name: 'Price', show: price, check: (n) => (n > 0 && n < 100 ? undefined : 'Between RM0.01 and RM99.99') },
  { key: 'stock', name: 'In stock', show: count, check: (n) => (Number.isInteger(n) && n >= 0 ? undefined : 'A whole number') },
  { key: 'low', name: 'Warn below', show: count, check: (n) => (Number.isInteger(n) && n >= 0 ? undefined : 'A whole number') },
]

export function PriceList() {
  const [rows, setRows] = useState(start)
  const box = useRef<HTMLDivElement>(null)
  const down = (i: number, name: string) => {
    const next = rows[i + 1]
    // The cell below opens for typing. On the last row, the keyboard stays put.
    const target = next ? `${tiles[next.tile].name}, ${name}` : `${tiles[rows[i]?.tile ?? 'plain'].name}, ${name}`
    requestAnimationFrame(() => {
      const cell = box.current?.querySelector<HTMLElement>(`[data-cell="${target}"]`)
      cell?.focus()
      if (next) cell?.click()
    })
  }
  return (
    <div ref={box}>
      <Table caption="Prices and stock">
        <thead><tr><th scope="col">Tile</th>{columns.map((c) => <NumberHead key={c.key} className="pe-5!">{c.name}</NumberHead>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.tile}>
              <th scope="row" className="w-1/3 font-[560] whitespace-nowrap">
                <span className="flex min-h-9 items-center gap-3">
                  <Tile id={r.tile} size={28} className="shrink-0 rounded-[5px]" />
                  <span>{tiles[r.tile].name}{r.stock < r.low && <span className="block text-[0.8125rem] font-[450] text-bad">Running low</span>}</span>
                </span>
              </th>
              {columns.map((c) => (
                <NumberCell key={c.key}>
                  <EditCell
                    name={`${tiles[r.tile].name}, ${c.name}`}
                    value={r[c.key]}
                    show={c.show}
                    check={c.check}
                    onDown={() => down(i, c.name)}
                    onSave={(n) => {
                      setRows((all) => all.map((x) => (x.tile === r.tile ? { ...x, [c.key]: n } : x)))
                      toast(`${tiles[r.tile].name}: ${c.name.toLowerCase()} is now ${c.show(n)}`, { undo: () => setRows((all) => all.map((x) => (x.tile === r.tile ? { ...x, [c.key]: r[c.key] } : x))) })
                    }}
                  />
                </NumberCell>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
}

const makers = ['Daniel Lim', 'Priya Nair', 'Hafiz Osman'] as const
type Line = { tile: TileId; maker: (typeof makers)[number]; firing: number; shop: boolean }

export function InTheRow() {
  const [rows, setRows] = useState<Line[]>(tileIds.map((tile, i) => ({ tile, maker: makers[i % 3] ?? makers[0], firing: [400, 250, 600, 350, 500, 300][i] ?? 300, shop: i !== 3 })))
  const change = (row: Line, part: Partial<Line>, said: string) => {
    const put = (next: Line) => setRows((all) => all.map((r) => (r.tile === row.tile ? next : r)))
    put({ ...row, ...part })
    toast(said, { undo: () => put(row) })
  }
  const columns: Column<Line>[] = [
    { id: 'tile', header: 'Tile', width: 180, value: (r) => tiles[r.tile].name, cell: (r) => <span className="flex items-center gap-3 font-[560]"><Tile id={r.tile} size={28} className="shrink-0 rounded-[5px]" />{tiles[r.tile].name}</span> },
    { id: 'maker', header: 'Made by', width: 180, value: (r) => r.maker, cell: (r) => <SelectCell name={`Made by, ${tiles[r.tile].name}`} value={r.maker} options={makers} onChange={(maker) => change(r, { maker }, `${maker} makes ${tiles[r.tile].name} now`)} /> },
    { id: 'firing', header: 'Each firing', width: 130, number: true, value: (r) => r.firing, cell: (r) => <EditCell name={`${tiles[r.tile].name}, each firing`} value={r.firing} show={count} check={(n) => (Number.isInteger(n) && n > 0 && n <= 1200 ? undefined : 'From 1 to 1,200')} onSave={(firing) => change(r, { firing }, `${tiles[r.tile].name}: ${count(firing)} in each firing`)} /> },
    { id: 'shop', header: 'In the shop', width: 120, value: (r) => (r.shop ? 'Yes' : 'No'), cell: (r) => <SwitchCell name={`${tiles[r.tile].name} in the shop`} checked={r.shop} onChange={(shop) => change(r, { shop }, `${tiles[r.tile].name} is ${shop ? 'in' : 'out of'} the shop`)} /> },
  ]
  return <DataTable label="Tiles to change in the row" rows={rows} columns={columns} getId={(r) => r.tile} />
}
