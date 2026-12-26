import malaysia from '@/demo/maps/malaysia.json'
import { type Drop, drops } from '@/demo/places'
import { ZoomMap } from '@/ui/zoom-map'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when there are too many places for pins. Close ones join into a circle with a count, and split again as people zoom in.',
  examples: [{ show: 'Orders', title: 'December orders', note: 'Press a circle to zoom into it.', wide: true }],
  options: [
    ['gather', 'A function in the example. It joins dots that would sit within 44 pixels of each other, so it follows the zoom.'],
    ['show', 'Given to your pins. Moves the map until all the spots you pass are in view.'],
  ],
}

/** Joins dots that are close on the screen. */
function gather(all: Drop[], zoom: number, reach = 44) {
  const groups: Drop[][] = []
  for (const drop of all) {
    const near = groups.find(([first]) => first && Math.hypot(first.spot[0] - drop.spot[0], first.spot[1] - drop.spot[1]) * zoom < reach)
    if (near) near.push(drop)
    else groups.push([drop])
  }
  return groups
}

export function Orders() {
  return (
    <ZoomMap map={malaysia} label="December orders in Malaysia" fit={drops.map((d) => d.spot)} className="h-120">
      {(at, zoom, show) =>
        gather(drops, zoom).map((group) => {
          const [first] = group
          if (!first) return null
          const middle = [0, 1].map((i) => group.reduce((sum, d) => sum + (d.spot[i] ?? 0), 0) / group.length)
          const spot = at([middle[0] ?? 0, middle[1] ?? 0])
          if (group.length === 1) return <i key={first.id} aria-hidden title={first.city} className="absolute size-3 -translate-1/2 rounded-full bg-chart-1 ring-2 ring-panel" style={spot} />
          const wide = 26 + Math.sqrt(group.length) * 5
          return (
            <button key={first.id} type="button" aria-label={`${group.length} orders near ${first.city}, zoom in`} onClick={() => show(group.map((d) => d.spot))} style={{ ...spot, width: wide, height: wide }} className="absolute grid -translate-1/2 cursor-pointer place-items-center rounded-full bg-chart-1 text-[0.8125rem] font-[560] text-bg ring-2 ring-panel hover:ring-4">
              {group.length}
            </button>
          )
        })
      }
    </ZoomMap>
  )
}
