import { costs, places } from '@/demo/charts'
import { AxisChart } from '@/ui/charts/axes'
import { flag, type Page } from '../types'

export const page: Page = {
  when: 'Use it when names are long, or when there are more than about eight of them. Sort the bars, longest first, unless the names have their own order.',
  bench: {
    controls: [flag('goal', 'Goal')],
    show: (v) => <AxisChart label="Orders in December by country" data={places} x="country" sideways goal={v.goal ? { value: 30, name: 'Goal' } : undefined} bars={[{ key: 'orders', name: 'Orders' }]} />,
    code: (v) => `<AxisChart\n  label="Orders in December by country"\n  data={places}\n  x="country"\n  sideways${v.goal ? "\n  goal={{ value: 30, name: 'Goal' }}" : ''}\n  bars={[{ key: 'orders', name: 'Orders' }]}\n/>`,
  },
  examples: [{ show: 'Pairs', title: 'Two amounts for each name', note: 'Press a name in the legend to hide it.', wide: true }],
  options: [
    ['sideways', 'Lays the bars down.', 'they stand up'],
    ['data, x', 'The rows, and which value names each one.'],
    ['bars', 'Which values to draw: key, name and an optional colour.'],
    ['goal', 'A line to compare against.', 'none'],
  ],
}

export function Pairs() {
  return <AxisChart label="Cost of glaze and work, tile by tile" data={costs} x="tile" sideways format={(n) => `${n} cents`} bars={[{ key: 'glaze', name: 'Glaze' }, { key: 'work', name: 'Work' }]} />
}
