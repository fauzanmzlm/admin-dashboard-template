import { gas } from '@/demo/charts'
import { price } from '@/lib/format'
import { Candles } from '@/ui/charts/columns'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for prices that move all day or all week, with readers who know how to read it. For everyone else, draw a line of the closing price.',
  examples: [
    { show: 'Gas', title: 'Week by week', note: 'Hollow went up, solid went down. The thin line reaches the highest and lowest price.', wide: true },
    { show: 'Short', title: 'A few weeks', wide: true },
  ],
  options: [['data', 'A name, open, high, low and close for each day or week.'], ['format', 'Writes the price for people.', '1,200'], ['height', 'How tall the chart is, in pixels.', '280']],
}

export function Gas() {
  return <Candles label="Gas, for one megawatt hour" data={gas} format={price} tools />
}

export function Short() {
  return <Candles label="Gas in the last eight weeks" data={gas.slice(-8)} format={price} height={220} />
}
