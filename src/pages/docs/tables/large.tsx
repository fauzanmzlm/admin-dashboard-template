import { CaretDownIcon, CaretUpIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useDeferredValue, useMemo, useRef, useState } from 'react'
import { tileIds, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { Empty } from '@/ui/bits'
import { TextField } from '@/ui/field'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when people need to scroll or search through thousands of rows without waiting. Most lists are better with pages, which are easier to come back to.',
  examples: [{ show: 'Readings', title: '100,000 kiln readings', note: 'Only the rows in view are drawn, so it scrolls, sorts and searches without a wait.', wide: true }],
}

type Reading = { id: number; time: string; kiln: number; tile: string; heat: number; gas: number }

/** Makes the same readings every time, one a minute, counting back from today. */
function makeReadings(n: number): Reading[] {
  const last = Date.UTC(2026, 11, 24, 14, 24)
  return Array.from({ length: n }, (_, i) => {
    const tile = tiles[tileIds[Math.floor(i / 480) % tileIds.length] ?? 'plain']
    const wave = Math.sin((i % 480) / 153)
    const time = new Date(last - i * 60_000).toISOString()
    return { id: n - i, time: `${time.slice(0, 10)} ${time.slice(11, 16)}`, kiln: (i % 4) + 1, tile: tile.name, heat: Math.round(20 + Math.max(0, wave) * (tile.heat - 20) + ((i * 7919) % 9)), gas: Math.round(Math.max(0, wave) * 380 + ((i * 104729) % 23)) / 10 }
  })
}

const columns: { key: keyof Reading; name: string; width: string; number?: boolean; unit?: string }[] = [
  { key: 'id', name: 'Reading', width: 'w-24' },
  { key: 'time', name: 'Time', width: 'w-40' },
  { key: 'kiln', name: 'Kiln', width: 'w-20' },
  { key: 'tile', name: 'Tile', width: 'w-32' },
  { key: 'heat', name: 'Heat', width: 'w-24', number: true, unit: ' °C' },
  { key: 'gas', name: 'Gas', width: 'w-24', number: true, unit: ' m³' },
]
const high = 36

export function Readings() {
  const [all] = useState(() => makeReadings(100_000))
  const [words, setWords] = useState('')
  const [sort, setSort] = useState<{ key: keyof Reading; up: boolean }>({ key: 'id', up: false })
  // Lets typing stay smooth while the list catches up.
  const later = useDeferredValue(words)
  const rows = useMemo(() => {
    const word = later.trim().toLowerCase()
    const found = word ? all.filter((r) => r.tile.toLowerCase().includes(word) || r.time.includes(word)) : [...all]
    const { key, up } = sort
    return found.sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (up ? 1 : -1))
  }, [all, later, sort])

  const box = useRef<HTMLDivElement>(null)
  const list = useVirtualizer({ count: rows.length, getScrollElement: () => box.current, estimateSize: () => high, overscan: 8 })
  const seen = list.getVirtualItems()
  const above = seen[0]?.start ?? 0
  const below = list.getTotalSize() - (seen.at(-1)?.end ?? 0)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <TextField hideLabel className="w-64" label="Search readings" placeholder="Tile or date, such as 2026-12-01" before={<MagnifyingGlassIcon aria-hidden />} value={words} onValueChange={(v) => {
          setWords(v)
          box.current?.scrollTo({ top: 0 })
        }} />
        <p role="status" className="text-ink-2">{count(rows.length)} readings</p>
      </div>
      <div ref={box} role="region" aria-label="Kiln readings" tabIndex={0} className="h-96 overflow-auto rounded-lg ring-1 ring-line -outline-offset-2">
        <table aria-rowcount={rows.length + 1} className="w-full min-w-140 table-fixed">
          <thead>
            <tr aria-rowindex={1}>
              {columns.map((c) => (
                <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.up ? 'ascending' : 'descending') : 'none'} className={cx('sticky top-0 z-1 bg-panel px-3 py-2 text-[0.8125rem] font-[450] text-ink-2 shadow-[0_1px_0_var(--line)]', c.width, c.number ? 'text-end' : 'text-start')}>
                  <button type="button" onClick={() => setSort({ key: c.key, up: sort.key === c.key && !sort.up })} className={cx('inline-flex items-center gap-1 rounded hover:text-ink', sort.key === c.key && 'font-[560] text-ink')}>
                    {c.name}
                    {sort.key === c.key && (sort.up ? <CaretUpIcon size={12} weight="bold" aria-hidden /> : <CaretDownIcon size={12} weight="bold" aria-hidden />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {above > 0 && <tr aria-hidden style={{ height: above }}><td colSpan={columns.length} /></tr>}
            {seen.map((item) => {
              const row = rows[item.index]
              return (
                row && (
                  <tr key={row.id} aria-rowindex={item.index + 2} style={{ height: high }} className="border-b border-line hover:bg-side">
                    {columns.map((c) => <td key={c.key} className={cx('truncate px-3', c.number && 'text-end')}>{typeof row[c.key] === 'number' && c.key !== 'kiln' ? count(Number(row[c.key])) : row[c.key]}{c.unit}</td>)}
                  </tr>
                )
              )
            })}
            {below > 0 && <tr aria-hidden style={{ height: below }}><td colSpan={columns.length} /></tr>}
          </tbody>
        </table>
        {!rows.length && <Empty title="Nothing matches">Search for a tile, or a date such as 2026-12-01.</Empty>}
      </div>
    </>
  )
}
