import { mix } from '@/demo/data'
import { tiles } from '@/demo/tiles'
import { money } from '@/lib/format'
import { Donut } from '@/ui/charts/donut'
import type { Page } from '../types'

const parts = mix.slice(0, 3).map((m) => ({ name: tiles[m.tile].name, value: m.share * 610 }))

export const page: Page = {
  when: 'Use it for two to four parts of one whole, when one is clearly the largest. If the total matters, use a donut. To compare parts closely, use bars.',
  examples: [
    { show: 'Patterns', title: 'A few parts', note: 'The amounts stand beside it, so nobody has to guess an angle.', wide: true },
    { show: 'Deposit', title: 'Two parts', wide: true },
  ],
  options: [
    ['whole', 'Fills the middle. Without it, the same chart is a donut.', 'a ring'],
    ['parts', 'A name and a value for each. Put the largest first.'],
    ['format', 'Writes the number for people.', '1,200'],
  ],
}

export function Patterns() {
  return <Donut whole label="Tiles shipped in December, by pattern" parts={[...parts, { name: 'Others', value: 26 * 610, colour: 'var(--chart-4)' }]} />
}

export function Deposit() {
  return <Donut whole label="What Hotel Brisa has paid" format={money} parts={[{ name: 'Paid', value: 13920 }, { name: 'To pay', value: 4640, colour: 'var(--edge)' }]} />
}
