import { waits } from '@/demo/charts'
import { BoxPlot } from '@/ui/charts/columns'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it to compare how much a value varies, not only its average. Explain it once near the chart, because many people have never read one.',
  examples: [
    { show: 'Waits', title: 'From order to van', note: 'Half of the orders are inside the box. The thick line is the middle one, and dots are unusually slow.', wide: true },
  ],
  options: [['groups', 'A name and all its values. The chart works out the rest.'], ['range', 'The lowest and highest value on the scale.', 'as much as the data needs'], ['format', 'Writes the value for people, such as 9 days.', '1,200']],
}

export function Waits() {
  return <BoxPlot label="Days from order to van" groups={waits} range={[0, 25]} format={(n) => `${Number(n.toFixed(1))} d`} />
}
