import { useState } from 'react'
import type { mix as Mix } from '@/demo/data'
import { Tile, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'

/** One hundred tiles, one for each percent of sales. */
export function Wall({ data, total }: { data: typeof Mix; total: number }) {
  const [focus, setFocus] = useState<string>()
  const cells = data.flatMap(({ tile, share }) => Array.from({ length: share }, (_, i) => ({ tile, i })))
  return (
    <>
      <div className="mx-auto grid max-w-sm grid-cols-10 overflow-hidden rounded-lg" aria-hidden>
        {cells.map(({ tile, i }, n) => (
          <span key={n} onPointerEnter={() => setFocus(tile)} onPointerLeave={() => setFocus(undefined)} className={cx('-m-[0.5px] block transition-opacity duration-150', focus && focus !== tile && 'opacity-20')}>
            <Tile id={tile} turn={tiles[tile].turns ? i % 2 : 0} className="block w-full" />
          </span>
        ))}
      </div>
      <ul className="mt-4 grid">
        {data.map(({ tile, share }) => (
          <li key={tile} onPointerEnter={() => setFocus(tile)} onPointerLeave={() => setFocus(undefined)} className={cx('-mx-2 flex h-9 items-center gap-3 rounded-lg px-2', focus === tile && 'bg-fill')}>
            <Tile id={tile} size={20} className="rounded-xs" />
            <span className="flex-1">{tiles[tile].name}</span>
            <span className="text-ink-2">{count((share * total) / 100)}</span>
            <span className="w-9 text-end font-[560]">{share}%</span>
          </li>
        ))}
      </ul>
    </>
  )
}
