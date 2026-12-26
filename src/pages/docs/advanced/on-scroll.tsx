import { useRef, useState } from 'react'
import { Floor } from '@/demo/floor'
import type { TileId } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { Appear } from '@/ui/appear'
import { ReadingBar } from '@/ui/reading-bar'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use the bar and the small header on long reading pages. Let pictures come in once, on pages that sell something. In an app that people use all day, leave scrolling alone.',
  examples: [
    { show: 'Story', title: 'A reading bar and a header that shrinks', note: 'Scroll inside the box.', wide: true },
    { show: 'Pictures', title: 'Pictures that come in once', note: 'Scroll inside the box. Each one plays the first time you reach it, and then stays.', wide: true },
  ],
  options: [
    ['ReadingBar', 'Takes of, a ref to the box that scrolls.', 'it follows the whole page'],
    ['Appear onScroll', 'Waits until a quarter of it can be seen.', 'it plays straight away'],
  ],
}

const parts: [string, string][] = [
  ['Digging', 'The clay comes from a field outside Shah Alam. We let it rest under wet cloth for three weeks, because clay that is rushed cracks in the kiln.'],
  ['Pressing', 'Each tile is pressed by hand into a wooden frame, then turned out to dry. On a damp day that takes twice as long, and nobody can hurry it.'],
  ['Glazing', 'The white ground is tin. The blue is cobalt, and it looks grey until it has been through the fire, so painters work from memory.'],
  ['Firing', 'The kiln climbs for five hours, holds its heat, then cools overnight. We open it in the morning. After thirty years, someone still holds their breath.'],
]

export function Story() {
  const box = useRef<HTMLDivElement>(null)
  const [small, setSmall] = useState(false)
  return (
    <div ref={box} role="region" aria-label="How a tile is made" tabIndex={0} onScroll={(e) => setSmall(e.currentTarget.scrollTop > 24)} className="h-96 overflow-y-auto rounded-lg ring-1 ring-line ring-inset -outline-offset-2">
      <div className="sticky top-0 z-1 h-20 bg-bg/0">
        <div className={cx('flex flex-col justify-center bg-bg px-5 transition-[height] duration-200 sm:px-8', small ? 'h-12' : 'h-20')}>
          <h3 className={cx('w-fit origin-left font-[560] tracking-tight transition-transform duration-200 rtl:origin-right', 'text-2xl', small && 'scale-[0.67]')}>How a tile is made</h3>
        </div>
        <ReadingBar of={box} />
      </div>
      <div className="grid max-w-prose gap-7 px-5 py-6 sm:px-8">
        {parts.map(([name, text]) => <section key={name}><h4 className="font-[560]">{name}</h4><p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-2">{text}</p></section>)}
      </div>
    </div>
  )
}

const rooms: [TileId, string][] = [['telaga', 'A bakery in Cebu'], ['sireh', 'A pool in Langkawi'], ['senja', 'A fireplace in Jurong'], ['kenanga', 'A kitchen in Siem Reap']]

export function Pictures() {
  return (
    <div role="region" aria-label="Finished rooms" tabIndex={0} className="grid h-96 gap-10 overflow-y-auto rounded-lg p-5 ring-1 ring-line ring-inset -outline-offset-2 sm:p-8">
      {rooms.map(([tile, name]) => (
        <Appear key={tile} onScroll kind="slide" distance={28} speed="slow">
          <figure><Floor tile={tile} cols={10} rows={4} className="h-56 w-full rounded-xl" /><figcaption className="mt-2 text-ink-2">{name}</figcaption></figure>
        </Appear>
      ))}
    </div>
  )
}
