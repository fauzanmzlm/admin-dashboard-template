import { buyers, years } from '@/demo/charts'
import { AxisChart } from '@/ui/charts/axes'
import { flag, type Page } from '../types'

export const page: Page = {
  when: 'Use it for amounts over time where the volume matters. Always start at zero. If two areas would cover each other, stack them or use lines.',
  bench: {
    controls: [flag('goal', 'Goal')],
    show: (v) => <AxisChart label="Tiles shipped in 2026" data={years} x="month" goal={v.goal ? { value: 50000, name: 'Goal' } : undefined} areas={[{ key: 'now', name: 'Tiles' }]} />,
    code: (v) => `<AxisChart\n  label="Tiles shipped in 2026"\n  data={years}\n  x="month"${v.goal ? "\n  goal={{ value: 50000, name: 'Goal' }}" : ''}\n  areas={[{ key: 'now', name: 'Tiles' }]}\n/>`,
  },
  examples: [{ show: 'Layers', title: 'Stacked', note: 'The top edge is the total.', wide: true }],
  options: [['areas', 'Which values to draw.'], ['stacked', 'Piles the areas on each other.', 'they overlap']],
}

export function Layers() {
  return <AxisChart label="Tiles shipped by type of customer" data={buyers} x="month" stacked areas={[{ key: 'homes', name: 'Homes' }, { key: 'trade', name: 'Architects' }, { key: 'hotels', name: 'Hotels' }]} />
}
