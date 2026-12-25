import { Tile, tiles } from '@/demo/tiles'
import { count, money } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Fetched } from '@/ui/fetched'

export function FigureTiles() {
  return (
    <Fetched boxed path="/sellers" what={tr('Sales by tile')} empty={tr('Tiles appear once one is sold.')} className="min-h-28">
      {(sellers) => (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {sellers.slice(0, 4).map(({ tile, sold }) => (
            <li key={tile} className="flex overflow-hidden rounded-xl bg-panel ring-1 ring-line">
              <div aria-hidden className="grid w-28 shrink-0 grid-cols-2 overflow-hidden" style={{ background: tiles[tile].ground }}>
                {[0, 1, 2, 3].map((n) => <Tile key={n} bare id={tile} turn={tiles[tile].turns ? [0, 1, 3, 2][n] : 0} className="block w-full" />)}
              </div>
              <div className="min-w-0 self-center px-4 py-3">
                <p className="text-ink-2">{tiles[tile].name}</p>
                <p className="text-xl font-[540] tracking-tight">{money(sold * tiles[tile].price)}</p>
                <p className="text-[0.8125rem] text-ink-2">{tr('{sold} tiles', { sold: count(sold) })}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Fetched>
  )
}
