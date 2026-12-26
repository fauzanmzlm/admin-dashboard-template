import { FactoryIcon, StorefrontIcon, XIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import malaysia from '@/demo/maps/malaysia.json'
import { shops } from '@/demo/places'
import { cx } from '@/lib/cx'
import { Button } from '@/ui/button'
import { Pin, ZoomMap } from '@/ui/zoom-map'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for a handful of places people may visit or compare. Put a list beside the map, so nobody has to hunt for a pin.',
  examples: [{ show: 'Shops', title: 'Places with details', note: 'Pick a pin or a name. Drag to move, and hold Ctrl or Cmd to zoom with the wheel.', wide: true }],
  options: [
    ['map', 'The shapes to draw. The template has the world, Southeast Asia and Malaysia with its states, and a script that makes more.'],
    ['fit', 'Spots that must be in view when the map opens.'],
    ['target', 'Moves the map here when it changes.', 'it stays put'],
    ['children', 'Pins and cards. You get a function that turns a spot into a position.'],
    ['place(lng, lat)', 'Turns longitude and latitude into a spot on the map.'],
  ],
}

export function Shops() {
  const [picked, setPicked] = useState<string>()
  const shop = shops.find((s) => s.name === picked)
  return (
    <div className="grid w-full gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <ul className="grid content-start gap-0.5 max-lg:order-2 max-lg:grid-cols-2">
        {shops.map((s) => (
          <li key={s.name}>
            <button type="button" aria-pressed={s.name === picked} onClick={() => setPicked(s.name)} className={cx('w-full rounded-lg px-3 py-2 text-start', s.name === picked ? 'bg-fill' : 'hover:bg-side')}>
              <span className="block font-[560]">{s.name}</span>
              <span className="block text-[0.8125rem] text-ink-2">{s.kind}</span>
            </button>
          </li>
        ))}
      </ul>
      <ZoomMap map={malaysia} label="Where to find Metadata tiles" fit={shops.map((s) => s.spot)} target={shop?.spot} className="h-120">
        {(at) => (
          <>
            {shops.map((s) => (
              <Pin key={s.name} name={`${s.name}, ${s.kind.toLowerCase()}`} style={at(s.spot)} active={s.name === picked} onClick={() => setPicked(s.name)}>
                {s.kind === 'Workshop' ? <FactoryIcon aria-hidden /> : <StorefrontIcon aria-hidden />}
              </Pin>
            ))}
            {shop && (
              <div data-card style={at(shop.spot)} className="absolute z-2 mt-3 w-60 -translate-x-1/2 cursor-auto rounded-xl bg-pop p-4 shadow-pop select-text">
                <p className="pe-8 font-[560]">{shop.name}, {shop.kind.toLowerCase()}</p>
                <p className="mt-1 text-ink-2">{shop.street}</p>
                <p className="text-ink-2">{shop.hours}</p>
                <span className="absolute end-2 top-2"><Button look="quiet" size="small" icon aria-label="Close" onClick={() => setPicked(undefined)}><XIcon aria-hidden /></Button></span>
              </div>
            )}
          </>
        )}
      </ZoomMap>
    </div>
  )
}
