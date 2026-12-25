import { drying } from '@/demo/charts'
import { RangeArea } from '@/ui/charts/columns'
import type { Page } from '../types'

const spread = [2, 3, 5, 7, 10, 13]
const guess = [58, 61, 60, 64, 67, 71].map((usual, i) => ({ name: ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'][i] ?? '', low: usual - (spread[i] ?? 0), usual, high: usual + (spread[i] ?? 0) }))

export const page: Page = {
  when: 'Use it when a value moves between a lowest and a highest, such as temperature or a forecast. The line is what usually happens.',
  examples: [
    { show: 'Room', title: 'Lowest, usual and highest', wide: true },
    { show: 'Forecast', title: 'A forecast', note: 'The band widens, because next month is easier to guess than May.', wide: true },
  ],
  options: [['data', 'A name, low, usual and high for each step.'], ['names', 'What the three values are called.', 'Lowest, Usual, Highest'], ['range', 'The lowest and highest value on the scale.', 'as much as the data needs']],
}

export function Room() {
  return <RangeArea label="Temperature in the drying room" data={drying} format={(n) => `${n} °C`} />
}

export function Forecast() {
  return <RangeArea label="Tiles we expect to ship, in thousands" data={guess} range={[0, 90]} names={['At least', 'Expected', 'At most']} />
}
