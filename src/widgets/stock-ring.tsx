import { useState } from 'react'
import { type TileId, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { count, money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Fetched } from '@/ui/fetched'
import { Panel } from '@/ui/panel'

const colours: Record<TileId, string> = {
  kinta: 'var(--chart-1)', kenanga: 'var(--chart-2)', sireh: 'var(--chart-3)', senja: 'var(--chart-4)', telaga: '#A9BFEA', plain: 'var(--edge)',
}

function Stock({ stock }: { stock: { tile: TileId; count: number }[] }) {
  const [focus, setFocus] = useState<TileId>()
  const parts = stock.map((s) => ({ ...s, value: s.count * tiles[s.tile].price })).sort((a, b) => b.value - a.value)
  const total = parts.reduce((sum, p) => sum + p.value, 0)
  const shown = parts.find((p) => p.tile === focus)
  let start = 0
  return (
    <>
      <div className="relative mx-auto grid size-52 place-items-center">
        <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 -rotate-90" fill="none" strokeWidth="13">
          {parts.map((p) => {
            const share = (p.value / total) * 100
            const from = start
            start += share
            return <circle key={p.tile} cx="50" cy="50" r="43" pathLength="100" stroke={colours[p.tile]} strokeDasharray={`${share - 0.8} 100`} strokeDashoffset={-from} onPointerEnter={() => setFocus(p.tile)} onPointerLeave={() => setFocus(undefined)} className={cx('transition-opacity', focus && focus !== p.tile && 'opacity-25')} />
          })}
        </svg>
        <p className="pointer-events-none text-center">
          <span className="block text-[0.8125rem] text-ink-2">{shown ? tiles[shown.tile].name : tr('In the warehouse')}</span>
          <span className="block text-2xl font-[520] tracking-tight">{money(shown?.value ?? total)}</span>
        </p>
      </div>
      <ul className="-mx-2 mt-4">
        {parts.map((p) => (
          <li key={p.tile} onPointerEnter={() => setFocus(p.tile)} onPointerLeave={() => setFocus(undefined)} className={cx('flex h-9 items-center gap-3 rounded-lg px-2', focus === p.tile && 'bg-fill')}>
            <i aria-hidden className="size-2.5 rounded-xs" style={{ background: colours[p.tile] }} />
            <span className="flex-1">{tiles[p.tile].name}</span>
            <span className="text-ink-2">{count(p.count)}</span>
            <span className="w-16 text-end font-[560]">{money(p.value)}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

export function StockRing() {
  return (
    <Panel title={tr('Stock value')} className="h-full">
      <Fetched path="/stock" what={tr('The stock list')} empty={tr('Finished tiles show up here.')} className="h-96">
        {(stock) => <Stock stock={stock} />}
      </Fetched>
    </Panel>
  )
}
