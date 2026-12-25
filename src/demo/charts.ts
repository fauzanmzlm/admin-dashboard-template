import { addDays, weekday } from '@/lib/dates'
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
