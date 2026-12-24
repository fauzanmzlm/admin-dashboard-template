import { spending, visitors } from '@/demo/charts'
import { money } from '@/lib/format'
import { Flow } from '@/ui/charts/flow'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it to follow an amount through two to four steps, such as visitors to orders. With only two ends, bars say it faster.',
  examples: [
    { show: 'Visits', title: 'From visitor to order', note: 'Point at a band or a name to follow it.', wide: true },
    { show: 'Money', title: 'Where the money goes', wide: true },
  ],
  options: [['nodes', 'Each stop: an id, a name, its column and a colour.'], ['links', 'From, to and how much. What goes into a stop should also come out.'], ['height', 'In pixels.', '320']],
}

export function Visits() {
  return <Flow label="December visitors, from arrival to order" nodes={visitors.nodes} links={visitors.links} />
}

export function Money() {
  return <Flow label="December sales and costs" nodes={spending.nodes} links={spending.links} format={money} />
}
