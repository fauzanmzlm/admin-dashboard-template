import { costs, places, years } from '@/demo/charts'
import { AxisChart } from '@/ui/charts/axes'
import { flag, type Page } from '../types'

export const page: Page = {
  when: 'Use it to compare amounts. The bars start at zero, so their length is honest. For more than about 12 points in time, a line is calmer.',
  bench: {
    controls: [flag('before', 'Last year too', true), flag('goal', 'Goal')],
    show: (v) => <AxisChart label="Tiles shipped in 2026" data={years} x="month" goal={v.goal ? { value: 50000, name: 'Goal' } : undefined} bars={[...(v.before ? [{ key: 'before', name: '2025', colour: 'var(--edge)' }] : []), { key: 'now', name: '2026', colour: 'var(--chart-1)' }]} />,
    code: (v) => `<AxisChart\n  label="Tiles shipped in 2026"\n  data={years}\n  x="month"${v.goal ? "\n  goal={{ value: 50000, name: 'Goal' }}" : ''}\n  bars={[${v.before ? "\n    { key: 'before', name: '2025', colour: 'var(--edge)' }," : ''}\n    { key: 'now', name: '2026', colour: 'var(--chart-1)' },\n  ]}\n/>`,
  },
  examples: [
    { show: 'Sideways', title: 'Long names', note: 'Lay the bars down and sort them, longest first.', wide: true },
    { show: 'Pairs', title: 'Two amounts for each name', note: 'Past three, stack them or draw separate charts.', wide: true },
  ],
  options: [
    ['label', 'Says what the chart shows. Screen readers use it, and so does the table.'],
    ['data, x', 'The rows, and which value names each one.'],
    ['bars', 'Which values to draw: key, name and an optional colour.'],
    ['sideways', 'Lays the bars down.', 'they stand up'],
    ['goal', 'A line to compare against.', 'none'],
    ['format', 'Writes the number for people, such as €40.', '1,200'],
  ],
}

export function Sideways() {
  return <AxisChart label="Orders in December by country" data={places} x="country" sideways bars={[{ key: 'orders', name: 'Orders' }]} />
}

export function Pairs() {
  return <AxisChart label="Cost of glaze and work for one tile" data={costs} x="tile" height={230} format={(n) => `${n} cents`} bars={[{ key: 'glaze', name: 'Glaze' }, { key: 'work', name: 'Work' }]} />
}
