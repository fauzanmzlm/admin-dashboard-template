import type { TileId } from './tiles'

/** `days` is the average time on the way, and `whole` the percent that arrived without a chip. */
export type Delivery = { to: string; boxes: number; days: number; whole: number }
export const deliveries: Delivery[] = [
  { to: 'Kuala Lumpur', boxes: 412, days: 1.4, whole: 99.6 },
  { to: 'Ipoh', boxes: 368, days: 1.8, whole: 99.2 },
  { to: 'Surabaya', boxes: 97, days: 3.1, whole: 98.3 },
  { to: 'Bangkok', boxes: 214, days: 4.2, whole: 97.9 },
  { to: 'Tampines', boxes: 188, days: 5.6, whole: 96.8 },
  { to: 'Jurong', boxes: 141, days: 6.3, whole: 95.1 },
  { to: 'Da Nang', boxes: 126, days: 4.4, whole: 98.7 },
]

/** Sales in December, and what is left once clay, gas, wages and delivery are paid. */
export type Earning = { tile: TileId; sales: number; left: number }
export const earnings: Earning[] = [
  { tile: 'kinta', sales: 104_200, left: 36_400 },
  { tile: 'kenanga', sales: 81_700, left: 22_800 },
  { tile: 'plain', sales: 58_900, left: 15_900 },
  { tile: 'telaga', sales: 46_300, left: 9_974 },
  { tile: 'senja', sales: 24_100, left: -3_200 },
  { tile: 'sireh', sales: 16_674, left: -7_500 },
]
