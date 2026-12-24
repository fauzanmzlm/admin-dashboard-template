import { useEffect, useRef, useState } from 'react'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { count, price } from '@/lib/format'
import { NumberCell, NumberHead, Table } from '@/ui/table'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when people change many small values in one go, such as prices or stock. To change one row in depth, open a form instead.',
  examples: [{ show: 'PriceList', title: 'A price list', note: 'Press a value to change it. Enter saves and moves down, Tab moves across, and Escape puts the old value back.', wide: true }],
}

type Row = { tile: TileId; price: number; stock: number; low: number }
type Key = 'price' | 'stock' | 'low'
const start: Row[] = tileIds.map((tile, i) => ({ tile, price: tiles[tile].price, stock: [4120, 2650, 860, 1310, 980, 2400][i] ?? 0, low: 1000 }))
const columns: { key: Key; name: string; show: (n: number) => string; check: (n: number) => string | undefined }[] = [
  { key: 'price', name: 'Price', show: price, check: (n) => (n > 0 && n < 100 ? undefined : 'Between €0.01 and €99.99') },
  { key: 'stock', name: 'In stock', show: count, check: (n) => (Number.isInteger(n) && n >= 0 ? undefined : 'A whole number') },
  { key: 'low', name: 'Warn below', show: count, check: (n) => (Number.isInteger(n) && n >= 0 ? undefined : 'A whole number') },
]

function Cell({ name, value, show, check, onSave, onDown }: { name: string; value: number; show: (n: number) => string; check: (n: number) => string | undefined; onSave: (n: number) => void; onDown: () => void }) {
  const [draft, setDraft] = useState<string>()
  const [problem, setProblem] = useState<string>()
  const button = useRef<HTMLButtonElement>(null)
  const back = useRef(false)
  useEffect(() => {
    if (draft === undefined && back.current) button.current?.focus()
    back.current = false
  }, [draft])

  const save = () => {
    if (draft === undefined) return true
    const n = Number(draft.replace(/[€,\s]/g, ''))
    const wrong = !draft.trim() || Number.isNaN(n) ? 'Type a number' : check(n)
    setProblem(wrong)
    if (wrong) return false
    if (n !== value) onSave(n)
    setDraft(undefined)
    return true
  }
  const cancel = () => {
    back.current = true
    setProblem(undefined)
    setDraft(undefined)
  }

  if (draft === undefined)
    return <button ref={button} type="button" data-cell={name} aria-label={`${name}, ${show(value)}, change`} onClick={() => setDraft(String(value))} className="h-9 w-full rounded-md px-2 text-end hover:ring-1 hover:ring-edge hover:ring-inset">{show(value)}</button>
  return (
    <span className="relative block">
      <input
        autoFocus
        inputMode="decimal"
        aria-label={name}
        aria-invalid={!!problem}
        aria-describedby={problem && 'cell-problem'}
        value={draft}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setDraft(e.target.value)
          setProblem(undefined)
        }}
        // Leaving with a wrong value puts the old one back, so nothing half-typed is kept.
        onBlur={() => save() || cancel()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') cancel()
          if (e.key === 'Tab' && !save()) e.preventDefault()
          if (e.key === 'Enter') {
            e.preventDefault()
            if (save()) onDown()
          }
        }}
        className={cx('h-9 w-full rounded-md bg-panel px-2 text-end ring-2 outline-none ring-inset', problem ? 'ring-bad' : 'ring-ink')}
      />
      {problem && <span id="cell-problem" role="alert" className="absolute end-0 top-full z-2 mt-1 rounded-md bg-pop px-2 py-1 text-[0.8125rem] whitespace-nowrap text-bad shadow-pop">{problem}</span>}
    </span>
  )
}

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
                  <Cell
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
