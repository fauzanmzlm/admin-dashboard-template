import { tr } from '@/lib/i18n'
import { SALES, SALES_BEFORE } from './money'
import { months } from './months'

/** `rest` marks the row that holds every other city. */
export type CitySales = { city: string; sales: number[]; rest?: boolean }
/** What each month came to. December stops today. */
const totals = [246_300, 238_900, 271_400, 268_200, SALES_BEFORE, SALES]
const cities: CitySales[] = [
  { city: tr('Lisbon'), sales: [38_400, 31_200, 41_900, 44_600, 52_300, 58_700] },
  { city: tr('Porto'), sales: [29_800, 24_100, 33_500, 36_200, 41_800, 46_900] },
  { city: tr('Rotterdam'), sales: [22_900, 18_300, 26_700, 29_100, 31_600, 34_400] },
  { city: tr('Bristol'), sales: [21_600, 23_900, 26_400, 22_700, 34_100, 31_500] },
  { city: tr('Leeds'), sales: [12_700, 15_400, 14_100, 18_600, 20_900, 24_300] },
  { city: tr('Malmö'), sales: [12_200, 16_800, 18_900, 15_400, 21_700, 23_100] },
  { city: tr('Valencia'), sales: [16_800, 19_500, 15_200, 11_700, 14_400, 10_600] },
  { city: tr('Aveiro'), sales: [9_300, 4_800, 8_500, 10_900, 9_700, 8_200] },
  { city: tr('Faro'), sales: [13_400, 14_100, 9_900, 7_800, 6_300, 5_900] },
]
export const byCity: CitySales[] = [...cities, { city: tr('Everywhere else'), rest: true, sales: totals.map((t, i) => t - cities.reduce((sum, c) => sum + (c.sales[i] ?? 0), 0)) }]
export const cityMonths = months.slice(6)
/** The strongest month of any one city. */
export const bestCityMonth = Math.max(...cities.flatMap((c) => c.sales))
