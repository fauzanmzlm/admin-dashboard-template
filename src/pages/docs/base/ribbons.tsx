import { Tile, type TileId, tiles } from '@/demo/tiles'
import { Button } from '@/ui/button'
import { Card } from '@/ui/card'
import { Ribbon } from '@/ui/ribbon'
import { toast } from '@/ui/toast'
import { type Page, pick, props, text } from '../types'

export const page: Page = {
  when: 'Use one ribbon per card, on one or two cards in a set. If everything has a ribbon, nothing stands out. For a plain fact such as stock, use a badge.',
  bench: {
    controls: [text('children', 'Text', 'New glaze'), pick('place', 'Place', ['edge', 'corner', 'flag']), pick('look', 'Look', ['ink', 'plain', 'bad'])],
    show: ({ children, ...v }) => (
      <Card className="w-56" media={<Tile id="kinta" className="block w-full" />}>
        <Ribbon {...v}>{String(children)}</Ribbon>
        <h3 className="font-[560]">Kinta arc</h3>
        <p className="text-ink-2">RM5.50 each</p>
      </Card>
    ),
    code: ({ children, ...v }) => `<Card media={<Tile id="kinta" className="block w-full" />}>\n  <Ribbon${props(v, { place: 'edge', look: 'ink' })}>${children}</Ribbon>\n  <h3 className="font-[560]">Kinta arc</h3>\n</Card>`,
  },
  examples: [
    { show: 'InASet', title: 'One in a set', wide: true },
    { show: 'Places', title: 'Three places', wide: true },
    { show: 'SoldOut', title: 'Sold out', note: 'The picture fades as well, and the button says what people can still do.' },
  ],
  states: [
    { name: 'Ink', show: <div className="relative h-20 rounded-lg ring-1 ring-line"><Ribbon>New glaze</Ribbon></div> },
    { name: 'Plain', show: <div className="relative h-20 rounded-lg ring-1 ring-line"><Ribbon look="plain">Last batch</Ribbon></div> },
    { name: 'Bad', show: <div className="relative h-20 rounded-lg ring-1 ring-line"><Ribbon look="bad">Sold out</Ribbon></div> },
  ],
  options: [
    ['children', 'One or two words. Under 12 letters for the corner.'],
    ['place', 'edge, corner or flag.', 'edge'],
    ['look', 'ink, plain or bad.', 'ink'],
  ],
}

export function InASet() {
  const range: TileId[] = ['kenanga', 'sireh', 'telaga']
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {range.map((id) => (
        <Card key={id} media={<Tile id={id} className="block w-full" />}>
          {id === 'sireh' && <Ribbon>New glaze</Ribbon>}
          <h3 className="font-[560]">{tiles[id].name}</h3>
          <p className="text-ink-2">RM{tiles[id].price.toFixed(2)} each</p>
        </Card>
      ))}
    </div>
  )
}

export function Places() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card media={<Tile id="senja" className="block w-full" />}><Ribbon look="plain">Last batch</Ribbon>Edge</Card>
      <Card media={<Tile id="kinta" className="block w-full" />}><Ribbon place="corner">New</Ribbon>Corner</Card>
      <Card media={<Tile id="telaga" className="block w-full" />}><Ribbon place="flag">Best seller</Ribbon>Flag</Card>
    </div>
  )
}

export function SoldOut() {
  return (
    <Card className="w-56" media={<Tile id="plain" className="block w-full opacity-50" />}>
      <Ribbon look="bad">Sold out</Ribbon>
      <h3 className="font-[560]">Plain tin</h3>
      <p className="text-ink-2">Back on 12 January</p>
      <Button look="secondary" size="small" className="mt-3" onClick={() => toast('We will email you')}>Tell me when it is back</Button>
    </Card>
  )
}
