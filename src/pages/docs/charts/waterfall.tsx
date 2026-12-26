import { toProfit } from '@/demo/charts'
import { money } from '@/lib/format'
import { Waterfall } from '@/ui/charts/columns'
import type { Page } from '../types'

const stock = [{ name: 'On 1 December', change: 12400 }, { name: 'Made', change: 61800 }, { name: 'Shipped', change: -61000 }, { name: 'Broken', change: -1700 }, { name: 'Now' }]

export const page: Page = {
  when: 'Use it to explain how one amount became another. Keep the steps in the order they happen, and finish with the total.',
  examples: [
    { show: 'Profit', title: 'From sales to profit', wide: true },
    { show: 'Stock', title: 'Up and down', note: 'Tiles in the warehouse this month.', wide: true },
  ],
  options: [['steps', 'A name and how much it changes. Leave change out for a total.'], ['format', 'Writes the amount for people, such as RM40.', '1,200']],
}

export function Profit() {
  return <Waterfall label="From sales to profit, December" steps={toProfit} format={money} height={320} tools />
}

export function Stock() {
  return <Waterfall label="Tiles in stock, December" steps={stock} />
}
