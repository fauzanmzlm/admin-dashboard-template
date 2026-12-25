import { toOrder } from '@/demo/charts'
import { Funnel } from '@/ui/charts/funnel'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for steps that everyone takes in the same order, to see where people leave. The step that loses the most is written darker.',
  examples: [
    { show: 'Orders', title: 'From visit to order', wide: true },
    { show: 'Hiring', title: 'Small numbers', note: 'It works the same with a handful of people.', wide: true },
  ],
  options: [['steps', 'A name and how many are left. Each should be smaller than the one before.'], ['format', 'Writes the number for people.', '1,200']],
}

export function Orders() {
  return <Funnel label="From visit to order, December" steps={toOrder} />
}

export function Hiring() {
  return <Funnel label="Hiring a kiln operator" steps={[{ name: 'Applied', value: 38 }, { name: 'Phone call', value: 14 }, { name: 'Trial day', value: 5 }, { name: 'Offer', value: 1 }]} />
}
