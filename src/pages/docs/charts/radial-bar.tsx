import { money } from '@/lib/format'
import { RadialBars } from '@/ui/charts/round'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for two to four goals that are read as "how far along". Rings of different size are hard to compare, so for exact amounts use bars. For one value with a limit, use a gauge.',
  examples: [
    { show: 'Goals', title: 'Three goals', wide: true },
    { show: 'One', title: 'One goal', wide: true },
  ],
  options: [['goals', 'A name, the value so far, and the goal. The first is the outer ring.'], ['format', 'On each goal. Writes its value for people.', '1,200']],
}

export function Goals() {
  return <RadialBars label="Goals for December" goals={[{ name: 'Sales', value: 331874, goal: 400000, format: money }, { name: 'Tiles shipped', value: 61000, goal: 65000 }, { name: 'Water used again', value: 58, goal: 80, format: (n) => `${n}%` }]} />
}

export function One() {
  return <RadialBars label="First aid course" goals={[{ name: 'People who finished', value: 17, goal: 23, colour: 'var(--chart-3)' }]} />
}
