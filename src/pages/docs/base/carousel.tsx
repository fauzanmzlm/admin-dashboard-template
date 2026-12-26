import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { Card } from '@/ui/card'
import { Carousel } from '@/ui/carousel'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for pictures of one thing, or a set people may want to browse. Do not hide anything important past the first slide, because many people never move it.',
  examples: [
    { show: 'Collection', title: 'One at a time', note: 'Swipe, use the buttons, or press the arrow keys.', wide: true },
    { show: 'WithThumbs', title: 'With thumbnails', wide: true },
    { show: 'SeveralInView', title: 'Several in view', note: 'On phones the next slide peeks in, so people know there is more.', wide: true },
  ],
  keys: [[['←', '→'], 'The slide before or after'], [['Tab'], 'Moves to the buttons and pictures']],
  options: [
    ['label', 'What the slides show, for screen readers.'],
    ['children', 'One element for each slide.'],
    ['view', '1, 2 or 3 slides in view on wide screens.', '1'],
    ['thumbs', 'Small pictures that jump to a slide.', 'a count, such as "1 of 3"'],
  ],
}

function Floor({ id }: { id: TileId }) {
  return (
    <div className="relative h-56 overflow-hidden sm:h-72" style={{ background: tiles[id].ground }}>
      <div aria-hidden className="grid grid-cols-6 sm:grid-cols-10">
        {Array.from({ length: 60 }, (_, i) => <Tile key={i} bare id={id} turn={tiles[id].turns ? (i % 2) + (Math.floor(i / 10) % 2) * 2 : 0} className="block w-full" />)}
      </div>
      <p className="absolute start-4 bottom-4 rounded-lg bg-panel px-3 py-1.5 font-[560]">{tiles[id].name}</p>
    </div>
  )
}

export function Collection() {
  return (
    <Carousel label="Winter collection">
      <Floor id="kenanga" />
      <Floor id="sireh" />
      <Floor id="telaga" />
    </Carousel>
  )
}

export function WithThumbs() {
  const range: TileId[] = ['senja', 'kenanga', 'sireh', 'telaga']
  return (
    <Carousel label="Tile patterns" thumbs={range.map((id) => ({ name: tiles[id].name, art: <Tile id={id} className="block size-full" /> }))}>
      {range.map((id) => <Floor key={id} id={id} />)}
    </Carousel>
  )
}

export function SeveralInView() {
  return (
    <Carousel label="All tiles" view={3}>
      {tileIds.map((id) => (
        <Card key={id} className="m-px" media={<Tile id={id} className="block w-full" />}>
          <h3 className="font-[560]">{tiles[id].name}</h3>
          <p className="text-ink-2">RM{tiles[id].price.toFixed(2)} each</p>
        </Card>
      ))}
    </Carousel>
  )
}
