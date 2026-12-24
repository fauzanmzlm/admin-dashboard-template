import { kilnUse } from '@/demo/charts'
import { busy } from '@/demo/widgets'
import { Heatmap } from '@/ui/charts/heat'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it to find a pattern across two lists, such as days and hours. One colour, from pale to strong, is easier to rank than many.',
  examples: [
    { show: 'Hours', title: 'Busy hours', wide: true },
    { show: 'WithValues', title: 'With the numbers', note: 'For a small grid, write the values too. The colour stays paler so they are easy to read.', wide: true },
  ],
  options: [['columns, rows', 'The names along the top, and a name and values for each row.'], ['showValues', 'Writes the number in each square.', 'only when you point'], ['format', 'Writes the number for people.', '1,200']],
}

export function Hours() {
  return <Heatmap label="Orders by day and hour" columns={Array.from({ length: 12 }, (_, i) => String(i + 8).padStart(2, '0'))} rows={busy.map((b) => ({ name: b.day, values: b.hours }))} format={(n) => `${n} orders`} />
}

export function WithValues() {
  return <Heatmap label="Kiln use by month" columns={kilnUse.columns} rows={kilnUse.rows} format={(n) => `${n}%`} showValues />
}
