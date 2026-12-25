import { tr } from '@/lib/i18n'
import type { TileId } from './tiles'

/** `days` is the average time on the way, and `whole` the percent that arrived without a chip. */
export type Delivery = { to: string; boxes: number; days: number; whole: number }
export const deliveries: Delivery[] = [
  { to: tr('Lisbon'), boxes: 412, days: 1.4, whole: 99.6 },
  { to: tr('Porto'), boxes: 368, days: 1.8, whole: 99.2 },
  { to: tr('Valencia'), boxes: 97, days: 3.1, whole: 98.3 },
  { to: tr('Rotterdam'), boxes: 214, days: 4.2, whole: 97.9 },
  { to: tr('Bristol'), boxes: 188, days: 5.6, whole: 96.8 },
  { to: tr('Leeds'), boxes: 141, days: 6.3, whole: 95.1 },
  { to: tr('Malmö'), boxes: 126, days: 4.4, whole: 98.7 },
]

/** Sales in December, and what is left once clay, gas, wages and delivery are paid. */
export type Earning = { tile: TileId; sales: number; left: number }
export const earnings: Earning[] = [
  { tile: 'alfama', sales: 104_200, left: 36_400 },
  { tile: 'belem', sales: 81_700, left: 22_800 },
  { tile: 'plain', sales: 58_900, left: 15_900 },
  { tile: 'rossio', sales: 46_300, left: 9_974 },
  { tile: 'forno', sales: 24_100, left: -3_200 },
  { tile: 'tejo', sales: 16_674, left: -7_500 },
]
