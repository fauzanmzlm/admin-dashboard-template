import { firings } from '@/demo/charts'
import { Dots } from '@/ui/charts/dots'
import type { Page } from '../types'

const hours = { name: 'Hours at full heat', format: (n: number) => n.toFixed(1), range: [1, 4] as [number, number], ticks: [1, 1.5, 2, 2.5, 3, 3.5, 4] }
const broken = { name: 'Broken tiles', format: (n: number) => `${n}%`, range: [0, 5] as [number, number], ticks: [0, 1, 2, 3, 4, 5] }

export const page: Page = {
  when: 'Use it to add a third value to a scatter chart. People judge size roughly, so put the two values that matter most on the scales.',
  examples: [
    { show: 'Loads', title: 'A third value', note: 'A bigger dot is a bigger load.', wide: true },
    { show: 'Both', title: 'Two groups', note: 'Press a name in the legend to see one at a time.', wide: true },
  ],
  options: [['groups', 'A name and dots for each. A dot needs a name, x, y and size.'], ['x, y', 'The name of each scale, how to write it, and where it starts and ends.'], ['size', 'Names the third value and turns dots into bubbles.', 'all dots are the same']],
}

export function Loads() {
  return <Dots label="Broken tiles by time and load, new kiln" groups={firings.slice(1)} x={hours} y={broken} size={{ name: 'Tiles in the load' }} />
}

export function Both() {
  return <Dots label="Broken tiles by time and load, both kilns" groups={firings} x={hours} y={broken} size={{ name: 'Tiles in the load' }} />
}
