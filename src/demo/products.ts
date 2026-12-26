import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import type { TileId } from './tiles'
import { tiles } from './tiles'

export type State = 'On sale' | 'Draft' | 'Hidden'
export const states: State[] = ['On sale', 'Draft', 'Hidden']
export type SizeName = '10 cm' | '14 cm' | '20 cm'
/** `box` is how many come in a box, and `across` how many fit along a picture. */
export const sizeFacts: Record<SizeName, { box: number; across: number }> = { '10 cm': { box: 50, across: 8 }, '14 cm': { box: 25, across: 6 }, '20 cm': { box: 12, across: 4 } }
export const sizeNames = Object.keys(sizeFacts) as SizeName[]
export type Size = { name: SizeName; code: string; price: number; stock: number; /** Warn below this many. */ low: number }
export const places = [tr('Indoor floor'), tr('Indoor wall'), tr('Outdoors'), tr('Pool')] as const
export type Place = (typeof places)[number]
export type Photo = { src: string; name: string }
export type Product = { id: string; name: string; shape: TileId; ground: string; ink: string; state: State; about: string; places: Place[]; sizes: Size[]; photos: Photo[]; added: string }

const [tin, cobalt, sky, celadon, ochre, iron] = ['#F6F5EF', '#1F3FB5', '#A9BFEA', '#86B59C', '#E3A72F', '#8A3B22'] as const
const words: Record<TileId, string> = {
  kinta: tr('Two arcs that meet in waves or circles, depending on how you turn them.'),
  kenanga: 'An eight-pointed star that needs no turning, so it is quick to lay.',
  sireh: tr('One leaf from corner to corner. Turn every second tile for a vine.'),
  telaga: tr('A thick ring, made for big floors that people cross all day.'),
  senja: tr('Split along the diagonal and taped by hand, with a sharp edge.'),
  plain: tr('No pattern, with small marks where the glaze ran. Good between busier tiles.'),
}
const indoors: Place[] = [tr('Indoor floor'), tr('Indoor wall')]
/** Pieces in stock are for 10, 14 and 20 cm. Together they match the stock on the dashboard. */
const rows: [TileId, colour: string, ground: string, ink: string, stock: (number | null)[], added: string, where: Place[], state?: State][] = [
  ['kinta', 'cobalt', tin, cobalt, [620, 1840, 310], '2017-05-02', [...indoors, tr('Outdoors')]],
  ['kinta', 'iron', tin, iron, [null, 640, 90], '2021-02-11', [...indoors, tr('Outdoors')]],
  ['kinta', 'celadon', tin, celadon, [180, 440, null], '2024-03-18', [...indoors, tr('Pool')]],
  ['kinta', 'night', cobalt, tin, [null, 0, null], '2026-09-07', indoors],
  ['kenanga', 'ochre', cobalt, ochre, [null, 1480, 260], '2018-10-01', indoors],
  ['kenanga', 'white', cobalt, tin, [null, 610, null], '2020-06-22', indoors],
  ['kenanga', 'iron', tin, iron, [null, 300, null], '2025-01-13', indoors],
  ['sireh', 'celadon', tin, celadon, [null, 410, 90], '2019-04-08', [...indoors, tr('Outdoors'), tr('Pool')]],
  ['sireh', 'cobalt', tin, cobalt, [null, 300, null], '2022-08-30', [...indoors, tr('Pool')]],
  ['sireh', 'ochre', tin, ochre, [null, 60, null], '2026-05-19', indoors],
  ['telaga', 'sky', sky, cobalt, [null, 760, 140], '2018-02-26', [tr('Indoor floor'), tr('Outdoors')]],
  ['telaga', 'ochre', tin, ochre, [null, 350, null], '2023-11-06', [tr('Indoor floor')]],
  ['telaga', 'iron', ochre, iron, [null, 60, null], '2026-12-15', [tr('Indoor floor')], 'Draft'],
  ['senja', 'ochre', ochre, iron, [null, 640, 120], '2017-05-02', indoors],
  ['senja', 'celadon', tin, celadon, [null, 220, null], '2025-09-23', indoors],
  ['plain', 'white', tin, tin, [700, 900, 200], '2017-05-02', [...places]],
  ['plain', 'cobalt', cobalt, cobalt, [null, 420, null], '2019-12-04', [...places]],
  ['plain', 'sky', sky, sky, [null, 180, null], '2022-04-12', indoors, 'Hidden'],
]
const factor = [0.56, 1, 1.85]
const least = [150, 250, 100]

export const products = createStore<Product[]>(rows.map(([shape, colour, ground, ink, stock, added, where, state = 'On sale']) => ({
  id: `${shape}-${colour}`, name: `${tiles[shape].name}, ${colour}`, shape, ground, ink, state, about: words[shape], places: where, photos: [], added,
  sizes: stock.flatMap((n, i): Size[] => {
    const name = sizeNames[i]
    return n === null || !name ? [] : [{ name, code: `${shape.slice(0, 3)}-${colour.slice(0, 3)}-${name.slice(0, 2)}`.toUpperCase(), price: Math.round(tiles[shape].price * (factor[i] ?? 1) * 10) / 10, stock: n, low: least[i] ?? 0 }]
  }),
})))

/** Changes the products, and gives back a way to undo it. */
export function change(next: (all: Product[]) => Product[]) {
  const before = products.get()
  products.set(next)
  return () => products.set(() => before)
}

export const stockOf = (p: Product) => p.sizes.reduce((sum, s) => sum + s.stock, 0)
export const cheapest = (p: Product) => Math.min(...p.sizes.map((s) => s.price))
export type Level = 'In stock' | 'Running low' | 'Sold out'
export const levels: Level[] = ['In stock', 'Running low', 'Sold out']
export const levelOf = (p: Product): Level => (stockOf(p) === 0 ? 'Sold out' : p.sizes.some((s) => s.stock < s.low) ? 'Running low' : 'In stock')
