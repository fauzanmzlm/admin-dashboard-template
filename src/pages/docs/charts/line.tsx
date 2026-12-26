import { firing, years } from '@/demo/charts'
import { AxisChart } from '@/ui/charts/axes'
import { flag, type Page } from '../types'

const priceList = [['2020', 4.2], ['2021', 4.2], ['2022', 4.6], ['2023', 5.1], ['2024', 5.1], ['2025', 5.3], ['2026', 5.5]].map(([year = '', price = 0]) => ({ year, price }))

export const page: Page = {
  when: 'Use it to follow change over time. A line may start above zero, because people read its slope and not its height. Four lines is plenty.',
  bench: {
    controls: [flag('before', 'Last year too', true), flag('zero', 'Start at zero')],
    show: (v) => <AxisChart label="Tiles shipped each month" data={years} x="month" range={[v.zero ? 0 : 20000, 'auto']} lines={[{ key: 'now', name: '2026', colour: 'var(--chart-1)' }, ...(v.before ? [{ key: 'before', name: '2025', colour: 'var(--ink-3)', dashed: true }] : [])]} />,
    code: (v) => `<AxisChart\n  label="Tiles shipped each month"\n  data={years}\n  x="month"${v.zero ? '' : "\n  range={[20000, 'auto']}"}\n  lines={[\n    { key: 'now', name: '2026', colour: 'var(--chart-1)' },${v.before ? "\n    { key: 'before', name: '2025', colour: 'var(--ink-3)', dashed: true }," : ''}\n  ]}\n/>`,
  },
  examples: [
    { show: 'Plan', title: 'Real against planned', note: 'A broken line reads as a plan.', wide: true },
    { show: 'Jumps', title: 'Steps', note: 'For a value that holds, then jumps, such as a price.', wide: true },
  ],
  options: [
    ['lines', 'Which values to draw. Add dashed for a plan or an older period.'],
    ['range', 'The lowest and highest value on the scale.', 'from 0 up'],
    ['steps', 'Holds each value until the next one.', 'straight lines'],
  ],
}

export function Plan() {
  return <AxisChart label="Firing 512, heat by hour" data={firing} x="hour" format={(n) => `${n} °C`} lines={[{ key: 'heat', name: 'Kiln' }, { key: 'plan', name: 'Plan', colour: 'var(--ink-3)', dashed: true }]} />
}

export function Jumps() {
  return <AxisChart label="Price of one Kinta tile" data={priceList} x="year" height={200} range={[3, 6]} steps format={(n) => `RM${n.toFixed(2)}`} lines={[{ key: 'price', name: 'Price' }]} />
}
