import { useState } from 'react'
import { type Order, orders } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { tiles } from '@/demo/tiles'
import { count, day, money, price } from '@/lib/format'
import { type Column, DataTable } from '@/ui/data-table'
import { type ImportField, ImportWindow } from '@/ui/import-window'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use import when people arrive with a list from another program. Check every row before anything is added, so one wrong line never spoils the rest.',
  examples: [
    { show: 'Bring', title: 'Import a CSV file', note: 'Press Import, then "Use an example". Two of its rows need fixing.', wide: true },
    { show: 'Take', title: 'Choose what to export', note: 'Pick Excel, CSV, PDF or a copy, tick the columns, and rename them. Tick some rows first to export only those.', wide: true },
  ],
  options: [
    ['fields', 'What a row holds. Each has a name, other headings that mean the same, and a check.'],
    ['checkRow', 'Checks a whole row against the others, such as a code that is used twice.'],
    ['example', 'A file to try it with.'],
    ['limit', 'The most rows in one file.', '5000'],
    ['onAdd', 'Gets the rows that passed. Send them to your server, and check them there again.'],
    ['importer', 'On a data table: adds the import button, and gives it to you as the trigger.'],
    ['file', 'On a data table: adds the export button, and names the file.'],
    ['file, on a column', 'What the file holds, when that is not the value it sorts by.'],
  ],
}

type Part = { code: string; name: string; pieces: number; price: number }
const number = (v: string) => Number(v.replace(/[RM\s]/g, '').replace(',', '.'))
const fields: ImportField[] = [
  { id: 'code', name: 'Code', need: true, same: ['sku', 'article'], tidy: (v) => v.toUpperCase(), check: (v) => (/^[A-Z]{3}-\d{2}$/.test(v) ? undefined : 'Like GRT-01.') },
  { id: 'name', name: 'Name', need: true, same: ['title', 'product'] },
  { id: 'pieces', name: 'In stock', same: ['quantity', 'qty', 'stock'], check: (v) => (Number.isInteger(number(v)) && number(v) >= 0 ? undefined : 'A whole number.') },
  { id: 'price', name: 'Price', need: true, same: ['cost', 'amount'], check: (v) => (number(v) > 0 ? undefined : 'More than 0.') },
]
const example = `SKU,Product,Qty,Price
grt-04,"Grout, sand",140,8.50
GRT-05,"Grout, slate",95,8.50
SEAL1,Sealer for floors,60,14.90
TRW-02,Notched trowel,many,19.00
SPC-03,Spacers 3 mm,800,2.40`

export function Bring() {
  const [rows, setRows] = useState<Part[]>([{ code: 'GRT-01', name: 'Grout, white', pieces: 210, price: 7.9 }, { code: 'GRT-02', name: 'Grout, charcoal', pieces: 85, price: 8.5 }])
  return (
    <DataTable
      label="Tools and grout" rows={rows} getId={(r) => r.code}
      columns={[
        { id: 'code', header: 'Code', width: 110, value: (r) => r.code },
        { id: 'name', header: 'Name', width: 220, value: (r) => r.name, cell: (r) => <span className="font-[560]">{r.name}</span> },
        { id: 'pieces', header: 'In stock', width: 110, number: true, value: (r) => r.pieces, cell: (r) => count(r.pieces) },
        { id: 'price', header: 'Price', width: 110, number: true, value: (r) => r.price, cell: (r) => price(r.price) },
      ]}
      importer={(button) => (
        <ImportWindow
          title="Import tools and grout" names={['item', 'items']} fields={fields} example={example} trigger={button}
          checkRow={(row, others) => (rows.some((r) => r.code === row.code) || others.find((o) => o.code === row.code) !== row ? { field: 'code', problem: 'This code is taken.' } : undefined)}
          onAdd={(added) => {
            setRows([...rows, ...added.map((r) => ({ code: r.code ?? '', name: r.name ?? '', pieces: number(r.pieces || '0'), price: number(r.price ?? '') }))])
            toast(`${added.length} ${added.length === 1 ? 'item' : 'items'} added`, { undo: () => setRows(rows) })
          }}
        />
      )}
    />
  )
}

const columns: Column<Order>[] = [
  { id: 'order', header: 'Order', width: 100, value: (o) => o.id },
  { id: 'customer', header: 'Customer', width: 200, value: (o) => o.customer },
  { id: 'city', header: 'City', width: 120, value: (o) => o.city, hidden: true },
  { id: 'tile', header: 'Tile', width: 120, value: (o) => tiles[o.tile].name },
  { id: 'placed', header: 'Placed', width: 110, value: (o) => o.placed, cell: (o) => day(o.placed) },
  { id: 'total', header: 'Total', width: 110, number: true, value: (o) => o.total, cell: (o) => money(o.total) },
  { id: 'status', header: 'Status', width: 150, value: (o) => o.status, cell: (o) => <StatusMark status={o.status} /> },
]

export function Take() {
  return <DataTable choose file="orders" label="Orders to export" rows={orders} columns={columns} getId={(o) => o.id} nameRow={(o) => `order ${o.id}`} pageSize={5} search="Customer or tile" actions={() => null} />
}
