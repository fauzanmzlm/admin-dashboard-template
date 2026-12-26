import { buyersTree } from '@/demo/charts'
import { money } from '@/lib/format'
import { Treemap } from '@/ui/charts/treemap'
import type { Page } from '../types'

const disk = [{ name: 'Photos', value: 4200 }, { name: 'Films', value: 3100 }, { name: 'Drawings', value: 1900 }, { name: 'Invoices', value: 640 }, { name: 'Tables', value: 420 }, { name: 'Letters', value: 180 }]

export const page: Page = {
  when: 'Use it for a whole with many parts of very different size. For five parts or fewer, bars are easier to compare.',
  examples: [
    { show: 'Sales', title: 'Tiles that open', note: 'Press Homes, Architects or Hotels to look inside.', wide: true },
    { show: 'Space', title: 'One level', wide: true },
  ],
  options: [
    ['parts', 'A name and a value for each. Give a part its own parts, and people can look inside.'],
    ['format', 'Writes the value for people, such as RM40.', '1,200'],
    ['height', 'How tall the chart is, in pixels.', '300'],
  ],
}

export function Sales() {
  return <Treemap label="Sales in 2026, by who bought" parts={buyersTree} format={money} tools />
}

export function Space() {
  return <Treemap label="Space used by files" height={220} parts={disk.map((d) => ({ ...d, colour: 'var(--chart-1)' }))} format={(n) => `${n / 1000} GB`} />
}
