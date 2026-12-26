import { ordersByDay } from '@/demo/charts'
import { YearMap } from '@/ui/charts/heat'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it to show rhythm over a year: quiet weekends, a slow festive month, a busy end of the year. It is not for reading exact numbers.',
  examples: [{ show: 'Orders', title: 'Orders in 2026', note: 'Weekends are pale, and August goes quiet while people are away.', wide: true }],
  options: [['from', 'The first day, such as 2026-01-01.'], ['values', 'One number for each day, in order.'], ['format', 'Writes the number for people.', '1,200']],
}

export function Orders() {
  return <YearMap label="Orders by day" from="2026-01-01" values={ordersByDay} format={(n) => `${n} ${n === 1 ? 'order' : 'orders'}`} />
}
