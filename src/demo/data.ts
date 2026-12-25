import { tr } from '@/lib/i18n'
import { type TileId, tiles } from './tiles'

/** The demo is frozen at this moment, so every screen agrees. */
export const today = '2026-12-24'
export const now = 14.4

export type Status = 'New' | 'In kiln' | 'Packing' | 'Shipped' | 'Payment late'
export const statuses: Status[] = ['New', 'In kiln', 'Packing', 'Shipped', 'Payment late']

export type Order = {
  id: string
  customer: string
  city: string
  tile: TileId
  pieces: number
  total: number
  placed: string
  status: Status
}

export type Firing = { id: string; kiln: number; tile: TileId; start: number; end: number }

const customers: [string, string][] = [
  [tr('Marlow & Finch Interiors'), tr('Bristol')], [tr('Studio Oduya'), tr('Lisbon')], [tr('Hotel Brisa'), tr('Porto')],
  [tr('Greta Lindqvist'), tr('Malmö')], [tr('Cantina do Largo'), tr('Évora')], ['Baan Nok Architects', tr('Rotterdam')],
  [tr('Clara Nogueira'), tr('Coimbra')], [tr('Kessler Bäder'), tr('Leipzig')], [tr('Ferreira & Filhos'), tr('Faro')],
  ['The Copper Kettle', tr('Galway')], [tr('Atelier Moreau'), tr('Lyon')], [tr('Ines Vidal'), tr('Valencia')],
  [tr('Nordhavn Bakery'), tr('Aarhus')], [tr('Pousada da Ria'), tr('Aveiro')], [tr('Okafor Build'), tr('Leeds')],
  [tr('Casa Tramonto'), tr('Bari')], [tr('Pim Dekker'), tr('Utrecht')], [tr('Lagoa Swim Club'), tr('Braga')],
]

const known: Order[] = [
  { id: '48213', customer: tr('Marlow & Finch Interiors'), city: tr('Bristol'), tile: 'alfama', pieces: 1240, total: 6820, placed: '2026-12-24', status: 'In kiln' },
  { id: '48212', customer: tr('Studio Oduya'), city: tr('Lisbon'), tile: 'tejo', pieces: 360, total: 2412, placed: '2026-12-24', status: 'In kiln' },
  { id: '48211', customer: tr('Atelier Moreau'), city: tr('Lyon'), tile: 'belem', pieces: 520, total: 3744, placed: '2026-12-23', status: 'New' },
  { id: '48210', customer: tr('Clara Nogueira'), city: tr('Coimbra'), tile: 'plain', pieces: 220, total: 682, placed: '2026-12-23', status: 'New' },
  { id: '48209', customer: tr('Hotel Brisa'), city: tr('Porto'), tile: 'rossio', pieces: 2900, total: 18560, placed: '2026-12-22', status: 'Packing' },
  { id: '48208', customer: tr('Nordhavn Bakery'), city: tr('Aarhus'), tile: 'alfama', pieces: 410, total: 2255, placed: '2026-12-22', status: 'Packing' },
  { id: '48207', customer: tr('Greta Lindqvist'), city: tr('Malmö'), tile: 'forno', pieces: 84, total: 571, placed: '2026-12-21', status: 'Payment late' },
]

/** Same numbers on every load: a small seeded generator instead of Math.random. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

function olderOrders(n: number): Order[] {
  const next = seeded(7)
  const pick = <T,>(list: readonly T[]) => list[Math.floor(next() * list.length)] as T
  const mix: TileId[] = ['alfama', 'alfama', 'alfama', 'belem', 'belem', 'tejo', 'tejo', 'rossio', 'forno', 'plain']
  return Array.from({ length: n }, (_, i) => {
    const [customer, city] = pick(customers)
    const tile = pick(mix)
    const pieces = Math.round((40 + next() ** 2 * 2600) / 10) * 10
    const placed = new Date(Date.UTC(2026, 11, 21) - Math.floor(i / 3.4) * 86_400_000).toISOString().slice(0, 10)
    const roll = next()
    const status: Status = i < 14 ? (roll < 0.4 ? 'In kiln' : roll < 0.8 ? 'Packing' : 'New') : roll < 0.05 ? 'Payment late' : 'Shipped'
    return { id: String(48206 - i), customer, city, tile, pieces, total: Math.round(pieces * tiles[tile].price), placed, status }
  })
}

export const orders: Order[] = [...known, ...olderOrders(141)]

export const firings: Firing[] = [
  { id: 'f1', kiln: 1, tile: 'alfama', start: 6, end: 11.5 },
  { id: 'f2', kiln: 1, tile: 'belem', start: 12, end: 20 },
  { id: 'f3', kiln: 2, tile: 'tejo', start: 7.5, end: 15.75 },
  { id: 'f4', kiln: 3, tile: 'plain', start: 6, end: 9.25 },
  { id: 'f5', kiln: 3, tile: 'forno', start: 10.5, end: 17 },
  { id: 'f6', kiln: 3, tile: 'alfama', start: 18.5, end: 24 },
  { id: 'f7', kiln: 4, tile: 'rossio', start: 12, end: 21.5 },
]

const months = [tr('Jan'), tr('Feb'), tr('Mar'), tr('Apr'), tr('May'), tr('Jun'), tr('Jul'), tr('Aug'), tr('Sep'), tr('Oct'), tr('Nov'), tr('Dec')]
const thisYear = [31, 34, 29, 38, 42, 40, 47, 45, 52, 49, 58, 61]
const lastYear = [28, 30, 31, 30, 35, 36, 38, 41, 40, 43, 44, 48]
export const shipped = months.map((month, i) => ({
  month,
  tiles: (thisYear[i] ?? 0) * 1000,
  before: (lastYear[i] ?? 0) * 1000,
  open: i === 11,
}))

/** Share of tiles shipped in December. Adds up to 100. */
export const mix: { tile: TileId; share: number }[] = [
  { tile: 'alfama', share: 34 }, { tile: 'belem', share: 22 }, { tile: 'tejo', share: 18 },
  { tile: 'rossio', share: 14 }, { tile: 'forno', share: 12 },
]
