import { daysBetween } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { type Order, orders, today } from './data'
import type { TileId } from './tiles'

/** Spreads a total over days, less at weekends. The parts add up to the total. */
function spread(total: number, days: number, firstWeekday: number) {
  const weights = Array.from({ length: days }, (_, i) => ((firstWeekday + i) % 7 > 4 ? 0.3 : 1) * (0.7 + ((i * 37) % 11) / 16))
  const all = weights.reduce((a, b) => a + b, 0)
  let run = 0
  return weights.map((w) => Math.round((run += w) * (total / all)))
}
export const SALES = 331_874
export const SALES_BEFORE = 317_411
export const SALES_GOAL = 380_000
const november = spread(SALES_BEFORE, 30, 6)
const december = spread(SALES, 24, 1)
/** Sales added up day by day. December stops today. */
export const pace = Array.from({ length: 31 }, (_, i) => ({ day: String(i + 1), ...(december[i] !== undefined && { now: december[i] }), before: november[Math.min(i, 29)] ?? SALES_BEFORE }))

export type Stage = 'Sent' | 'Talking' | 'Nearly there'
export const stages: Stage[] = ['Sent', 'Talking', 'Nearly there']
export type Quote = { id: string; customer: string; tile: TileId; what: string; value: number; chance: number; sent: string; stage: Stage; who: string }
export const quotes: Quote[] = [
  { id: 'Q-318', customer: tr('Lagoa Swim Club'), tile: 'tejo', what: tr('Changing rooms'), value: 29480, chance: 80, sent: '2026-12-10', stage: 'Nearly there', who: tr('Inês Matos') },
  { id: 'Q-321', customer: tr('Casa Tramonto'), tile: 'rossio', what: tr('Terrace and bar'), value: 41600, chance: 50, sent: '2026-12-14', stage: 'Talking', who: tr('Marta Sá') },
  { id: 'Q-322', customer: 'Baan Nok Architects', tile: 'alfama', what: tr('Stairwells, two houses'), value: 17050, chance: 50, sent: '2026-12-15', stage: 'Talking', who: tr('Marta Sá') },
  { id: 'Q-315', customer: tr('Pousada da Ria'), tile: 'belem', what: tr('Breakfast room'), value: 12960, chance: 75, sent: '2026-12-04', stage: 'Nearly there', who: tr('Inês Matos') },
  { id: 'Q-324', customer: tr('Okafor Build'), tile: 'plain', what: tr('Twelve bathrooms'), value: 22320, chance: 20, sent: '2026-12-18', stage: 'Sent', who: tr('Marta Sá') },
  { id: 'Q-325', customer: 'The Copper Kettle', tile: 'forno', what: tr('Fireplace and counter'), value: 3740, chance: 30, sent: '2026-12-21', stage: 'Sent', who: tr('Beatriz Lobo') },
]
export const sellers = [
  { name: tr('Marta Sá'), sold: 168_420, goal: 180_000 },
  { name: tr('Beatriz Lobo'), sold: 94_310, goal: 90_000 },
  { name: tr('Inês Matos'), sold: 69_144, goal: 70_000 },
]

/** December's costs. `plan` is what was set aside. */
export const costs = [
  { name: tr('Wages'), spent: 118_400, plan: 118_000 },
  { name: tr('Clay and glaze'), spent: 61_200, plan: 64_000 },
  { name: tr('Gas and power'), spent: 38_700, plan: 33_000 },
  { name: tr('Delivery'), spent: 21_900, plan: 22_500 },
  { name: tr('Rent and the rest'), spent: 17_300, plan: 17_500 },
]

const BANK = 96_000
const flow: [month: string, came: number, went: number][] = [
  [tr('Jan'), 168, 171], [tr('Feb'), 181, 174], [tr('Mar'), 159, 168], [tr('Apr'), 204, 188], [tr('May'), 226, 199], [tr('Jun'), 214, 203], [tr('Jul'), 251, 214], [tr('Aug'), 243, 232], [tr('Sep'), 279, 231], [tr('Oct'), 262, 229], [tr('Nov'), 304, 248], [tr('Dec'), 312, 257],
  [tr('Jan 27'), 205, 262], [tr('Feb 27'), 198, 221], [tr('Mar 27'), 240, 228],
]
let bank = BANK
/** What came in and went out, and what was left. The last three months are expected. */
export const cash = flow.map(([month, came, went], i) => ({ month, came: came * 1000, went: went * 1000, bank: (bank += (came - went) * 1000), expected: i > 11 }))

export const toPay = [
  { what: tr('Gas bill'), to: 'Lusogás', due: '2026-12-28', amount: 21_340 },
  { what: tr('December wages'), to: tr('11 people'), due: '2026-12-31', amount: 59_200 },
  { what: tr('Clay, 14 tonnes'), to: tr('Barros de Aveiro'), due: '2027-01-08', amount: 9_870 },
  { what: tr('VAT for December'), to: tr('Tax office'), due: '2027-01-20', amount: 34_115 },
]

export type Age = 'On time' | 'Up to 14 days late' | '15 to 30 days late' | 'Over 30 days late'
export const ages: Age[] = ['On time', 'Up to 14 days late', '15 to 30 days late', 'Over 30 days late']
export type Owed = Order & { days: number; age: Age }
/** Orders nobody has paid for yet. Open orders are on time. For late ones, the days count from when they were placed. */
export const owed: Owed[] = orders.filter((o) => o.status !== 'Shipped').map((o) => {
  const late = o.status === 'Payment late'
  const days = late ? daysBetween(o.placed, today) : 0
  return { ...o, days, age: !late ? 'On time' : days <= 14 ? 'Up to 14 days late' : days <= 30 ? '15 to 30 days late' : 'Over 30 days late' }
})
