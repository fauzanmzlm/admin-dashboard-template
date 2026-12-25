import { tr } from '@/lib/i18n'
import type { TileId } from './tiles'

/** How each tile sells, for tables with more than text in them. */
export type RangeLine = { tile: TileId; weeks: number[]; stock: number; room: number; stars: number; reviews: number; makers: string[]; tags: string[] }
export const range: RangeLine[] = [
  { tile: 'alfama', weeks: [310, 340, 325, 390, 420, 405, 460, 510], stock: 4120, room: 5000, stars: 4.8, reviews: 212, makers: [tr('Joost van Rijn'), tr('Teresa Quintela')], tags: ['Best seller'] },
  { tile: 'belem', weeks: [280, 260, 290, 270, 300, 310, 295, 330], stock: 2650, room: 4000, stars: 4.6, reviews: 148, makers: [tr('Teresa Quintela'), tr('Inês Matos'), tr('Marta Sá')], tags: ['Two firings'] },
  { tile: 'tejo', weeks: [240, 235, 210, 190, 205, 170, 150, 140], stock: 860, room: 3000, stars: 4.4, reviews: 96, makers: [tr('Joost van Rijn')], tags: ['Outdoors', 'Pool'] },
  { tile: 'rossio', weeks: [90, 120, 150, 145, 180, 230, 260, 290], stock: 1310, room: 3000, stars: 4.9, reviews: 57, makers: [tr('Inês Matos'), tr('Teresa Quintela')], tags: ['Outdoors'] },
  { tile: 'forno', weeks: [160, 150, 165, 155, 150, 160, 158, 162], stock: 980, room: 2000, stars: 4.1, reviews: 73, makers: [tr('Marta Sá')], tags: [] },
  { tile: 'plain', weeks: [500, 480, 520, 540, 530, 560, 590, 575], stock: 2400, room: 6000, stars: 4.5, reviews: 301, makers: [tr('Joost van Rijn'), tr('Marta Sá')], tags: ['Pool'] },
]
