import { ordersByDay } from '@/demo/charts'
import { shipped } from '@/demo/data'
import { addDays } from '@/lib/dates'
import { PolarArea } from '@/ui/charts/round'
import type { Page } from '../types'

const months = shipped.map((m, i) => ({ name: m.month, value: ordersByDay.reduce((sum, n, d) => sum + (Number(addDays('2026-01-01', d).slice(5, 7)) === i + 1 ? n : 0), 0) }))

export const page: Page = {
  when: 'Use it for things that go round, such as months or hours, when the rhythm matters more than the exact amount. For exact amounts, use columns.',
  examples: [
    { show: 'Year', title: 'Round the year', note: 'Point at a slice, or use the arrow keys.', wide: true },
    { show: 'Seasons', title: 'With colours', wide: true },
  ],
  options: [['parts', 'A name and a value for each, in their own order.'], ['format', 'Writes the value for people.', '1,200']],
}

export function Year() {
  return <PolarArea label="Orders by month, 2026" parts={months} />
}

export function Seasons() {
  return <PolarArea label="Visitors to the workshop" parts={[{ name: 'January to March', value: 420 }, { name: 'April to June', value: 960, colour: 'var(--chart-2)' }, { name: 'July to September', value: 510, colour: 'var(--chart-4)' }, { name: 'October to December', value: 230, colour: 'var(--chart-3)' }]} />
}
