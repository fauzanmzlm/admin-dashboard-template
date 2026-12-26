import { tr } from '@/lib/i18n'
import { orders } from './data'
import { type TileId, tileIds, tiles } from './tiles'

export type Kind = 'folder' | 'picture' | 'drawing' | 'sheet' | 'text' | 'pdf' | 'video' | 'zip' | 'other'
export type Can = 'view' | 'edit'
export type Entry = {
  id: string
  name: string
  kind: Kind
  /** The folder it is in. The top one is 'all', and what others share is in 'shared'. */
  in: string
  /** In bytes. A folder's size is worked out from what is inside. */
  size: number
  /** Such as 2026-12-24T14:05. */
  changed: string
  by: string
  star?: boolean
  /** The day it went to the bin. */
  binned?: string
  /** Who else can open it. */
  people: { who: string; can: Can }[]
  /** Anyone with the link can look at it. */
  link?: boolean
  /** Who shared it with you, and what you may do. */
  from?: { who: string; can: Can }
  log: { who: string; what: string; when: string }[]
  /** What the preview shows. A real server would send an address in `url`. */
  url?: string
  tile?: TileId
  scene?: 'front' | 'wall' | 'room'
  words?: string
  rows?: (string | number)[][]
  invoice?: string
}

const aisyah = 'Aisyah Rahman'
const michelle = 'Michelle Tan'
const suresh = 'Suresh Kumar'
const farah = 'Farah Idris'
const hafiz = 'Hafiz Osman'
const kB = 1000
const MB = 1000 * kB

const kinds: Record<string, Kind> = { jpg: 'picture', jpeg: 'picture', png: 'picture', webp: 'picture', gif: 'picture', svg: 'drawing', csv: 'sheet', xlsx: 'sheet', txt: 'text', md: 'text', pdf: 'pdf', mp4: 'video', mov: 'video', webm: 'video', zip: 'zip' }
export const kindOf = (name: string): Kind => kinds[name.split('.').at(-1)?.toLowerCase() ?? ''] ?? 'other'

type More = Partial<Omit<Entry, 'id' | 'name' | 'in' | 'size' | 'changed' | 'by'>>
let n = 0
const file = (at: string, name: string, size: number, changed: string, by: string, more: More = {}): Entry => ({
  id: `file${++n}`, name, in: at, size: Math.round(size), changed, by, kind: kindOf(name), people: [],
  log: [{ who: by, what: 'Added it', when: changed }], ...more,
})
const folder = (id: string, name: string, at: string, changed: string, by: string, more: More = {}): Entry => ({ ...file(at, name, 0, changed, by, more), id, kind: 'folder' })

const glaze: Record<TileId, string> = {
  kinta: 'Cobalt carbonate, 4 parts\nTin oxide, 9 parts\nClear base, 87 parts\n\nSieve twice. Paint the arc by hand, then dip the tile for two seconds.',
  kenanga: 'Cobalt carbonate, 6 parts\nYellow ochre, 11 parts\nClear base, 83 parts\n\nPaint the star last. If the ochre runs, wait ten minutes more between coats.',
  sireh: 'Copper carbonate, 2 parts\nWood ash, 24 parts\nClear base, 74 parts\n\nNeeds the full 1,180 °C. Below that, the green turns grey.',
  telaga: 'Cobalt carbonate, 3 parts\nTin oxide, 6 parts\nClear base, 91 parts\n\nTurn the wheel slowly for an even ring.',
  senja: 'Red iron oxide, 14 parts\nYellow ochre, 10 parts\nClear base, 76 parts\n\nTape the diagonal, and take the tape off while the glaze is still wet.',
  plain: 'Tin oxide, 10 parts\nClear base, 90 parts\n\nOne dip, three seconds. Wipe the back.',
}
const days = ['2026-12-23T16:10', '2026-12-22T11:35', '2026-12-18T09:20', '2026-12-11T15:02', '2026-11-27T10:44', '2026-11-12T13:18']
const tileFiles = tileIds.flatMap((id, i) => {
  const at = `tile-${id}`
  const name = tiles[id].name
  const when = days[i] ?? '2026-11-12T13:18'
  return [
    folder(at, name, 'tiles', when, michelle),
    file(at, `${name} drawing.svg`, (38 + i * 7) * kB, when, michelle, { tile: id, star: id === 'kinta', people: id === 'kinta' ? [{ who: suresh, can: 'view' }, { who: farah, can: 'edit' }] : [], log: [{ who: michelle, what: 'Made the line 1 mm thinner', when }, { who: michelle, what: 'Added it', when: '2026-10-02T09:15' }] }),
    file(at, `${name} front.jpg`, (3.1 + i * 0.4) * MB, when, farah, { tile: id, scene: 'front' }),
    file(at, `${name} wall.jpg`, (5.6 + i * 0.3) * MB, '2026-11-05T12:30', farah, { tile: id, scene: 'wall' }),
    file(at, `${name} glaze.txt`, 1.2 * kB, '2026-10-02T09:40', michelle, { words: `${name}\nFire at ${tiles[id].heat} °C\n\n${glaze[id]}` }),
  ]
})

const sheets = orders.slice(0, 6).map((o) =>
  file('orders', `Order ${o.id}, ${o.customer}.csv`, 2.4 * kB, `${o.placed}T10:${o.id.slice(3)}`, hafiz, {
    rows: [['Tile', 'Pieces', 'Price each', 'Total'], [tiles[o.tile].name, o.pieces, tiles[o.tile].price, o.total], ['Spare for cuts', Math.round(o.pieces * 0.05), 0, 0]],
  }),
)
const invoices = orders.filter((o) => o.status === 'Shipped' || o.id === '48209').slice(0, 7).map((o) => file('invoices', `Invoice ${o.id}.pdf`, 86 * kB, `${o.placed}T17:05`, farah, { invoice: o.id }))

const log = (heat: number) => [['Hour', 'Heat, °C', 'Plan, °C'], ...[0.02, 0.18, 0.41, 0.66, 0.88, 1, 1, 0.82, 0.55, 0.3].map((part, i) => [i, Math.round(part * heat - (i % 3) * 4), Math.round(part * heat)])]

export const files: Entry[] = [
  folder('tiles', tr('Tiles'), 'all', '2026-12-23T16:10', michelle, { people: [{ who: suresh, can: 'view' }] }),
  folder('orders', tr('Orders'), 'all', '2026-12-24T13:02', hafiz),
  folder('invoices', tr('Invoices'), 'orders', '2026-12-22T17:05', farah),
  folder('kilns', tr('Kilns'), 'all', '2026-12-24T12:40', suresh, { star: true, people: [{ who: suresh, can: 'edit' }] }),
  folder('showrooms', tr('Showrooms'), 'all', '2026-12-20T15:30', farah),
  folder('team', tr('Team'), 'all', '2026-12-15T09:00', aisyah),
  ...tileFiles,
  ...sheets,
  ...invoices,
  file('kilns', 'Kiln 1, week 51.csv', 14 * kB, '2026-12-24T12:40', suresh, { rows: log(1040) }),
  file('kilns', 'Kiln 2, week 51.csv', 14 * kB, '2026-12-24T12:41', suresh, { rows: log(1180), star: true }),
  file('kilns', 'Kiln 3, week 51.csv', 13 * kB, '2026-12-23T18:12', suresh, { rows: log(1060) }),
  file('kilns', 'Kiln 4, week 51.csv', 14 * kB, '2026-12-23T18:14', suresh, { rows: log(1120) }),
  file('kilns', 'Before you open a kiln.txt', 2 * kB, '2026-09-14T08:30', suresh, { words: 'Before you open a kiln\n\nWait until it is under 90 °C. The door shows the heat, and the number must stay there for ten minutes.\n\nWear the long gloves. The top shelf is always hotter than the door says.\n\nOpen it a hand wide first and count to sixty. Tiles crack from cold air, not from heat.' }),
  file('kilns', 'Service on 4 January.pdf', 210 * kB, '2026-12-21T14:20', suresh, { words: 'Kiln service, 4 January 2027\n\nKiln 2 gets a new third element. It has needed ten minutes more to reach 1,000 °C since the start of December.\n\nThe work takes from 08:00 to about 13:00. Kilns 1, 3 and 4 can keep firing.\n\nUntil then, keep kiln 2 under 1,100 °C.' }),
  file('showrooms', tr('Ipoh, front room.jpg'), 6.8 * MB, '2026-12-20T15:30', farah, { tile: 'kinta', scene: 'room', star: true }),
  file('showrooms', tr('Ipoh, stairs.jpg'), 5.9 * MB, '2026-12-20T15:31', farah, { tile: 'telaga', scene: 'room' }),
  file('showrooms', tr('Kuala Lumpur, window.jpg'), 7.2 * MB, '2026-12-08T11:10', farah, { tile: 'kenanga', scene: 'room' }),
  file('showrooms', tr('Kuala Lumpur, back wall.jpg'), 6.1 * MB, '2026-12-08T11:12', farah, { tile: 'sireh', scene: 'wall' }),
  file('showrooms', tr('Bangkok, entrance.jpg'), 6.4 * MB, '2026-11-19T16:45', farah, { tile: 'senja', scene: 'room' }),
  file('showrooms', 'Laying a floor.mp4', 98 * kB, '2026-12-02T10:05', farah),
  file('team', 'Welcome to Metadata.txt', 1.8 * kB, '2026-08-31T09:00', aisyah, { words: tr('Welcome to Metadata\n\nYour first week is for looking. Spend a day with each of us: Michelle for glazes, Suresh for the kilns, Hafiz for packing and Farah for customers.\n\nLunch is at one. Whoever opens the last kiln of the morning chooses the music.') }),
  file('team', 'Days off 2027.csv', 6 * kB, '2026-12-15T09:00', aisyah, { rows: [['Name', 'From', 'To', 'Days'], [michelle, '1 February', '5 February', 5], [suresh, '26 April', '7 May', 10], [farah, '2 August', '13 August', 10], [hafiz, '16 August', '27 August', 10]], people: [{ who: michelle, can: 'edit' }, { who: suresh, can: 'edit' }, { who: farah, can: 'edit' }, { who: hafiz, can: 'edit' }] }),
  file('team', 'Insurance.pdf', 480 * kB, '2026-06-30T12:00', aisyah, { words: 'Insurance for the workshop\n\nThe building, four kilns and up to 60,000 tiles are covered against fire, water and theft.\n\nTiles that break on the road are covered up to RM20,000 for each delivery.\n\nThe next payment is due on 30 June 2027.' }),
  file('team', 'Logo and fonts.zip', 62 * MB, '2026-05-11T10:25', michelle),
  file('all', 'Stock count.csv', 5 * kB, '2026-12-24T09:15', hafiz, { rows: [['Tile', 'On the shelf', 'Promised', 'Free'], ['Kinta arc', 6200, 4100, 2100], ['Kenanga star', 3900, 2600, 1300], ['Sireh leaf', 2400, 2100, 300], ['Telaga ring', 5100, 3600, 1500], ['Senja split', 1800, 700, 1100], ['Plain tin', 9400, 2200, 7200]] }),
  file('all', 'Prices from 1 February.pdf', 130 * kB, '2026-12-23T11:48', aisyah, { words: 'Prices from 1 February 2027\n\nBelem star goes from RM7.20 to RM7.60, because ochre costs more. All other tiles keep the same price.\n\nOrders placed before 1 February keep the old price, also when they are fired later.' }),
  file('shared', 'Terrace plan.pdf', 1.4 * MB, '2026-12-24T14:05', 'Elena Sok', { from: { who: 'Elena Sok', can: 'view' }, words: tr('Casa Sokha, terrace\n\n6,500 Telaga rings, in straight rows from the kitchen door to the sea wall.\n\nThe bar comes first, in February. It needs 480 rings and is marked in blue.\n\nThe terrace stands in heavy rain for months at a time.') }),
  file('shared', 'Chipped corner.jpg', 820 * kB, '2026-12-23T10:22', 'Niran Suk', { from: { who: 'Niran Suk', can: 'view' }, tile: 'kinta', scene: 'front' }),
  file('shared', 'New greens.txt', 1 * kB, '2026-12-23T09:50', michelle, { from: { who: michelle, can: 'edit' }, words: tr('Greens to try in January\n\n1. Sireh with half the ash\n2. Sireh with 1 part more copper\n3. The darker one Aisyah liked\n\nSix tiles of each. Look at them in daylight, next to the pale one.') }),
  file('shared', tr('Courtyard, Studio Yusof.jpg'), 4.4 * MB, '2026-12-18T11:15', 'Adam Yusof', { from: { who: 'Adam Yusof', can: 'view' }, tile: 'sireh', scene: 'room' }),
  file('all', 'Stock count, old.csv', 5 * kB, '2026-11-30T09:10', hafiz, { binned: '2026-12-22', rows: [['Tile', 'On the shelf'], ['Kinta arc', 5100], ['Kenanga star', 4400]] }),
  file('showrooms', tr('Ipoh, too dark.jpg'), 5.2 * MB, '2026-12-20T15:28', farah, { binned: '2026-12-20', tile: 'plain', scene: 'room' }),
  file('kilns', 'Kiln 2, week 46.csv', 14 * kB, '2026-11-16T18:02', suresh, { binned: '2026-12-01', rows: log(1180) }),
]
