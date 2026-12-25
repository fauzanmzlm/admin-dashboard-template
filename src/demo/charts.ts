import { addDays, weekday } from '@/lib/dates'
import { day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { land } from './names'
import { shipped } from './data'

/** Tiles shipped, in thousands of pieces a year ago and now. */
export const years = shipped.map((m) => ({ month: m.month, now: m.tiles, before: m.before }))

/** Tiles shipped each month, by who bought them. Adds up to the monthly totals. */
const split = [[52, 30], [50, 31], [49, 32], [47, 33], [46, 33], [45, 34], [44, 35], [44, 35], [43, 36], [42, 37], [41, 38], [40, 39]]
export const buyers = shipped.map((m, i) => {
  const [homes = 0, trade = 0] = split[i] ?? []
  const h = Math.round((m.tiles * homes) / 100)
  const t = Math.round((m.tiles * trade) / 100)
  return { month: m.month, homes: h, trade: t, hotels: m.tiles - h - t }
})

/** One firing, hour by hour. `plan` is what the kiln was told to do. */
const heat = [20, 95, 180, 290, 410, 540, 660, 775, 880, 965, 1030, 1040, 1038, 930, 800, 670, 545, 430, 330, 245, 180]
const plan = [20, 100, 190, 300, 420, 540, 660, 780, 890, 980, 1040, 1040, 1040, 920, 790, 660, 540, 425, 325, 240, 175]
export const firing = heat.map((n, i) => ({ hour: `${i} h`, heat: n, plan: plan[i] ?? 0 }))

export const places = [
  { country: tr(land('Portugal')), orders: 46 }, { country: tr(land('United Kingdom')), orders: 31 }, { country: tr(land('Spain')), orders: 22 },
  { country: tr(land('France')), orders: 18 }, { country: tr(land('Netherlands')), orders: 14 }, { country: tr(land('Sweden')), orders: 9 }, { country: tr(land('United States')), orders: 5 },
]

/** What a tile costs to make, in cents. */
export const costs = [
  { tile: 'Alfama', clay: 62, glaze: 88, firing: 74, work: 121 },
  { tile: 'Belem', clay: 62, glaze: 134, firing: 74, work: 178 },
  { tile: 'Tejo', clay: 62, glaze: 117, firing: 74, work: 163 },
  { tile: 'Rossio', clay: 62, glaze: 109, firing: 74, work: 152 },
  { tile: 'Forno', clay: 71, glaze: 96, firing: 112, work: 149 },
]

/** Tested in the workshop, scored out of 10. */
export const scores = [
  { score: tr('Wear'), glazed: 6, stone: 9 }, { score: tr('Grip'), glazed: 4, stone: 8 }, { score: tr('Frost'), glazed: 5, stone: 10 },
  { score: tr('Easy to clean'), glazed: 9, stone: 6 }, { score: tr('Colours'), glazed: 10, stone: 5 }, { score: tr('Price'), glazed: 7, stone: 5 },
]

/** Each firing: hours at full heat, tiles broken in every hundred, tiles in the load. */
const load = (rows: [number, number, number][], from: number) => rows.map(([x, y, size], i) => ({ name: tr('Firing {from}', { from: from + i }), x, y, size }))
export const firings = [
  { name: tr('Old kilns'), dots: load([[1.2, 4.1, 420], [1.5, 3.6, 480], [1.8, 3.1, 510], [2.0, 2.9, 460], [2.2, 2.4, 530], [2.5, 2.2, 540], [2.7, 2.3, 500], [3.0, 1.9, 520], [3.3, 2.5, 470], [3.6, 3.0, 490]], 401) },
  { name: tr('New kiln'), dots: load([[1.3, 2.7, 720], [1.6, 2.2, 540], [1.9, 1.8, 310], [2.1, 1.4, 690], [2.4, 1.1, 460], [2.6, 1.0, 220], [2.9, 1.2, 600], [3.2, 1.5, 350], [3.5, 1.9, 710]], 501) },
]

export const kilnUse = {
  columns: [tr('Jul'), tr('Aug'), tr('Sep'), tr('Oct'), tr('Nov'), tr('Dec')],
  rows: [
    { name: tr('Kiln 1'), values: [71, 64, 82, 78, 88, 91] }, { name: tr('Kiln 2'), values: [68, 59, 75, 72, 81, 84] },
    { name: tr('Kiln 3'), values: [55, 48, 63, 70, 74, 79] }, { name: tr('Kiln 4'), values: [82, 77, 90, 89, 95, 90] },
  ],
}

/** Orders on each day of 2026 so far. Made from a fixed pattern, so it is the same on every visit. */
export const ordersByDay = Array.from({ length: 358 }, (_, i) => {
  const day = weekday(addDays('2026-01-01', i))
  const quiet = i > 210 && i < 232
  const wave = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1
  const base = day > 4 ? 1.2 : 4.2
  return quiet ? Math.round(wave) : Math.round(base * (0.5 + wave) * (0.75 + i / 560))
})

/** How December's visitors became orders. */
export const visitors = {
  nodes: [
    { id: 'search', name: tr('Search'), column: 0 }, { id: 'social', name: 'Instagram', column: 0, colour: 'var(--chart-2)' }, { id: 'direct', name: tr('Came directly'), column: 0, colour: 'var(--chart-3)' },
    { id: 'patterns', name: tr('Patterns'), column: 1, colour: 'var(--ink-3)' }, { id: 'samples', name: tr('Samples'), column: 1, colour: 'var(--ink-3)' },
    { id: 'order', name: tr('Placed an order'), column: 2, colour: 'var(--chart-1)' }, { id: 'sample', name: tr('Asked for a sample'), column: 2, colour: 'var(--ink-3)' }, { id: 'left', name: tr('Left'), column: 2, colour: 'var(--edge)' },
  ],
  links: [
    { from: 'search', to: 'patterns', value: 620 }, { from: 'search', to: 'samples', value: 140 }, { from: 'social', to: 'patterns', value: 310 },
    { from: 'social', to: 'samples', value: 90 }, { from: 'direct', to: 'patterns', value: 210 }, { from: 'direct', to: 'samples', value: 112 },
    { from: 'patterns', to: 'order', value: 118 }, { from: 'patterns', to: 'sample', value: 236 }, { from: 'patterns', to: 'left', value: 786 },
    { from: 'samples', to: 'order', value: 30 }, { from: 'samples', to: 'sample', value: 164 }, { from: 'samples', to: 'left', value: 148 },
  ],
}

/** Where €331,874 of December sales went. */
export const spending = {
  nodes: [
    { id: 'sales', name: tr('Sales'), column: 0 },
    { id: 'made', name: tr('Making tiles'), column: 1, colour: 'var(--chart-2)' }, { id: 'run', name: tr('Running costs'), column: 1, colour: 'var(--chart-4)' }, { id: 'kept', name: tr('Left over'), column: 1, colour: 'var(--chart-3)' },
    { id: 'clay', name: tr('Clay and glaze'), column: 2, colour: 'var(--chart-2)' }, { id: 'energy', name: tr('Gas and power'), column: 2, colour: 'var(--chart-2)' }, { id: 'wages', name: tr('Wages'), column: 2, colour: 'var(--ink-3)' }, { id: 'rent', name: tr('Rent'), column: 2, colour: 'var(--chart-4)' }, { id: 'post', name: tr('Delivery'), column: 2, colour: 'var(--chart-4)' },
  ],
  links: [
    { from: 'sales', to: 'made', value: 168400 }, { from: 'sales', to: 'run', value: 104600 }, { from: 'sales', to: 'kept', value: 58874 },
    { from: 'made', to: 'clay', value: 61200 }, { from: 'made', to: 'energy', value: 38700 }, { from: 'made', to: 'wages', value: 68500 },
    { from: 'run', to: 'wages', value: 47300 }, { from: 'run', to: 'rent', value: 24800 }, { from: 'run', to: 'post', value: 32500 },
  ],
}

/** The drying room, week by week: the coldest, usual and warmest it was. */
export const drying = [[17, 21, 25], [18, 22, 26], [18, 22, 27], [19, 23, 29], [20, 25, 31], [21, 26, 33], [21, 27, 34], [20, 26, 32], [19, 24, 29], [18, 22, 26], [17, 21, 25], [16, 20, 24]]
  .map(([low = 0, usual = 0, high = 0], i) => ({ name: shipped[i]?.month ?? '', low, usual, high }))

/** What gas cost each week, for one megawatt hour. Each week opens where the last one closed. */
const closes = [31.2, 32.4, 31.8, 33.1, 34.6, 34.1, 35.9, 37.2, 36.4, 35.1, 35.8, 34.2, 33.0, 33.6, 32.1, 31.4, 32.2, 33.9, 35.4, 34.8, 36.3, 37.9, 37.1, 36.2]
export const gas = closes.map((close, i) => {
  const open = closes[i - 1] ?? 30.5
  const [up, down] = [0.4 + ((i * 7) % 5) * 0.25, 0.3 + ((i * 11) % 4) * 0.3]
  return { name: day(addDays('2026-07-13', i * 7)), open, high: Math.max(open, close) + up, low: Math.min(open, close) - down, close }
})

/** Days each pattern takes from order to van. */
export const waits = [
  { name: 'Alfama', values: [6, 7, 7, 8, 8, 8, 9, 9, 10, 10, 11, 12, 19] }, { name: 'Belem', values: [9, 10, 11, 12, 12, 13, 13, 14, 15, 15, 16, 18] },
  { name: 'Tejo', values: [8, 9, 9, 10, 11, 11, 12, 12, 13, 14, 15] }, { name: 'Rossio', values: [7, 8, 9, 9, 10, 10, 10, 11, 11, 12, 13, 20, 22] },
  { name: 'Forno', values: [11, 13, 14, 15, 17, 18, 18, 19, 21, 22, 24] },
]

/** December's visitors, from the first look to the order. */
export const toOrder = [{ name: tr('Visited the shop'), value: 1482 }, { name: tr('Looked at a pattern'), value: 1140 }, { name: tr('Worked out a price'), value: 412 }, { name: tr('Filled in the address'), value: 176 }, { name: tr('Placed an order'), value: 148 }]

/** Sales this year, by who bought and then by what they bought it for. */
export const buyersTree = [
  { name: tr('Homes'), value: 1420000, parts: [{ name: tr('Kitchens'), value: 610000 }, { name: tr('Bathrooms'), value: 480000 }, { name: tr('Floors'), value: 210000 }, { name: tr('Stairs'), value: 74000 }, { name: tr('Outside'), value: 46000 }] },
  { name: tr('Architects'), value: 1130000, parts: [{ name: tr('Restaurants'), value: 460000 }, { name: tr('Shops'), value: 290000 }, { name: tr('Offices'), value: 215000 }, { name: tr('Schools'), value: 165000 }] },
  { name: tr('Hotels'), value: 640000, parts: [{ name: tr('Bathrooms'), value: 330000 }, { name: tr('Lobbies'), value: 190000 }, { name: tr('Pools'), value: 120000 }] },
  { name: tr('Tile shops'), value: 310000 }, { name: tr('Samples'), value: 42000 },
]

/** Where December's sales went, one cost at a time. The same amounts as `spending`. */
export const toProfit = [{ name: tr('Sales'), change: 331874 }, { name: tr('Clay and glaze'), change: -61200 }, { name: tr('Gas and power'), change: -38700 }, { name: tr('Wages'), change: -115800 }, { name: tr('Rent'), change: -24800 }, { name: tr('Delivery'), change: -32500 }, { name: tr('Left over') }]

/** Each pattern's share of the tiles shipped, in 2025 and in 2026. */
export const shares = [
  { name: 'Alfama', from: 41, to: 34 }, { name: 'Belem', from: 17, to: 22, strong: true }, { name: 'Tejo', from: 19, to: 18 }, { name: 'Rossio', from: 15, to: 14 }, { name: 'Forno', from: 8, to: 12 },
]

/** Orders on each of the last 120 days. */
export const lately = ordersByDay.slice(-120).map((orders, i) => ({ day: day(addDays('2026-12-24', i - 119)), orders }))
