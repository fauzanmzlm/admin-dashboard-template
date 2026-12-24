import { buyers, costs } from '@/demo/charts'
import { AxisChart } from '@/ui/charts/axes'
import { flag, type Page } from '../types'

const groups = [{ key: 'homes', name: 'Homes' }, { key: 'trade', name: 'Architects' }, { key: 'hotels', name: 'Hotels' }]

export const page: Page = {
  when: 'Use it when the total matters most and its parts second. Only the bottom part starts from a flat line, so put the one people compare there.',
  bench: {
    controls: [flag('stacked', 'Stacked', true)],
    show: (v) => <AxisChart label="Tiles shipped by type of customer" data={v.stacked ? buyers : buyers.slice(6)} x="month" stacked={!!v.stacked} bars={groups} />,
    code: (v) => `<AxisChart\n  label="Tiles shipped by type of customer"\n  data={buyers}\n  x="month"${v.stacked ? '\n  stacked' : ''}\n  bars={[\n    { key: 'homes', name: 'Homes' },\n    { key: 'trade', name: 'Architects' },\n    { key: 'hotels', name: 'Hotels' },\n  ]}\n/>`,
  },
  examples: [{ show: 'Costs', title: 'Lying down', note: 'What one tile costs to make. Four parts is the most the colours can carry.', wide: true }],
  options: [
    ['stacked', 'Piles the bars on each other.', 'they stand side by side'],
    ['bars', 'Drawn from the bottom up, in this order. A part keeps its colour when others go.'],
  ],
}

export function Costs() {
  return <AxisChart label="What one tile costs to make" data={costs} x="tile" height={230} sideways stacked format={(n) => `${n} cents`} bars={[{ key: 'work', name: 'Work' }, { key: 'glaze', name: 'Glaze' }, { key: 'firing', name: 'Firing' }, { key: 'clay', name: 'Clay' }]} />
}
