import { years } from '@/demo/charts'
import { AxisChart } from '@/ui/charts/axes'
import type { Page } from '../types'

const average = years.map((m, i) => {
  const last = years.slice(Math.max(0, i - 2), i + 1)
  return { ...m, average: Math.round(last.reduce((sum, l) => sum + l.now, 0) / last.length) }
})
let made = 0
let planned = 0
const total = years.map((m) => ({ month: m.month, made: (made += m.now), planned: (planned += 43000) }))

export const page: Page = {
  when: 'Use it when a line adds meaning to the bars, such as an average or a plan. Both share one scale. Values in different units need two charts, because two scales can be made to say anything.',
  examples: [
    { show: 'Average', title: 'Bars with an average', note: 'The line is the average of the last three months.', wide: true },
    { show: 'Running', title: 'Area with a plan', note: 'Tiles made since January, against the plan for the year.', wide: true },
  ],
  options: [['bars, areas, lines', 'Give any mix. Areas are drawn first, then bars, then lines on top.']],
}

export function Average() {
  return <AxisChart label="Tiles shipped, with an average" data={average} x="month" bars={[{ key: 'now', name: 'Tiles', colour: 'var(--chart-1)' }]} lines={[{ key: 'average', name: 'Three month average', colour: 'var(--chart-2)' }]} />
}

export function Running() {
  return <AxisChart label="Tiles made this year against the plan" data={total} x="month" areas={[{ key: 'made', name: 'Made' }]} lines={[{ key: 'planned', name: 'Plan', colour: 'var(--ink)', dashed: true }]} />
}
