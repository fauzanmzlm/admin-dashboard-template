import { Tile, tiles } from '@/demo/tiles'
import { count, price } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Carousel } from '@/ui/carousel'
import { Fetched } from '@/ui/fetched'
import { Panel } from '@/ui/panel'

export function BestSellers() {
  return (
    <Panel title={tr('Best sellers')} className="h-full">
      <Fetched path="/sellers" what={tr('The best sellers')} empty={tr('Tiles show up here once one is sold.')} className="h-80">
        {(sellers) => (
          <Carousel label={tr('Tiles by sales')}>
            {sellers.map(({ tile, sold }) => (
              <div key={tile}>
                <Tile id={tile} className="block w-full rounded-lg" />
                <div className="mt-2.5 flex flex-wrap justify-between gap-x-2">
                  <h3 className="font-[560]">{tiles[tile].name}</h3>
                  <span>{price(tiles[tile].price)}</span>
                </div>
                <p className="text-[0.8125rem] text-ink-2">{tr('{sold} sold this month', { sold: count(sold) })}</p>
              </div>
            ))}
          </Carousel>
        )}
      </Fetched>
    </Panel>
  )
}
