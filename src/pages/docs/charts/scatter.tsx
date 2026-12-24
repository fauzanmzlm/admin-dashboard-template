import { firings } from '@/demo/charts'
import { Dots } from '@/ui/charts/dots'
import type { Page } from '../types'

const hours = { name: 'Hours at full heat', format: (n: number) => n.toFixed(1), range: [1, 4] as [number, number], ticks: [1, 1.5, 2, 2.5, 3, 3.5, 4] }
const broken = { name: 'Broken tiles', format: (n: number) => `${n}%`, range: [0, 5] as [number, number], ticks: [0, 1, 2, 3, 4, 5] }

export const page: Page = {
  when: 'Use it to see whether two values move together, and to spot the odd ones out. Three groups is the most that stays readable.',
  examples: [
    { show: 'Breakage', title: 'Two groups', note: 'About two and a half hours at full heat breaks the fewest tiles.', wide: true },
    { show: 'Bubbles', title: 'With a third value', note: 'A bigger dot is a bigger load.', wide: true },
  ],
  options: [['groups', 'A name and dots for each. A dot needs a name, x and y.'], ['x, y', 'The name of each scale, how to write it, where it starts and ends, and which values to mark.'], ['size', 'Names the third value and turns dots into bubbles.', 'all dots are the same']],
}

export function Breakage() {
  return <Dots label="Broken tiles by time at full heat" groups={firings} x={hours} y={broken} />
}

export function Bubbles() {
  return <Dots label="Broken tiles by time and load, new kiln" groups={firings.slice(1)} x={hours} y={broken} size={{ name: 'Tiles in the load' }} />
}
