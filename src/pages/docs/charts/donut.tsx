import { mix } from '@/demo/data'
import { tiles } from '@/demo/tiles'
import { money } from '@/lib/format'
import { Donut } from '@/ui/charts/donut'
import type { Page } from '../types'

const shares = mix.slice(0, 3).map((m) => ({ name: tiles[m.tile].name, value: Math.round(m.share * 610) }))
const other = 61000 - shares.reduce((sum, s) => sum + s.value, 0)

export const page: Page = {
  when: 'Use it for two to five parts of one whole, when a rough share is enough. To compare parts closely, use bars. Gather the small ones into "Others".',
  examples: [
    { show: 'Patterns', title: 'With the total', note: 'Point at a part or its name to read it in the middle.', wide: true },
    { show: 'Paid', title: 'Two parts', wide: true },
  ],
  options: [
    ['parts', 'A name and a value for each. Put the largest first.'],
    ['middle', 'What the total is called.'],
    ['format', 'Writes the number for people.', '1,200'],
  ],
}

export function Patterns() {
  return <Donut label="Tiles shipped in December, by pattern" middle="Tiles" parts={[...shares, { name: 'Others', value: other, colour: 'var(--edge)' }]} />
}

export function Paid() {
  return <Donut label="December invoices" middle="Invoiced" format={money} parts={[{ name: 'Paid', value: 312300 }, { name: 'Waiting', value: 19574, colour: 'var(--edge)' }]} />
}
