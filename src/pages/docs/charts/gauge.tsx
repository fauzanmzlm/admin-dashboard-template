import { useState } from 'react'
import { Gauge } from '@/ui/charts/gauge'
import { Slider } from '@/ui/slider'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for one live value where the limit matters, such as heat or space left. It takes a lot of room for one number, so for a row of values use progress bars.',
  examples: [
    { show: 'Try', title: 'With a limit', note: 'Move the slider past 1,100 °C.' },
    { show: 'Row', title: 'A few together' },
  ],
  options: [
    ['label', 'Always needed.'],
    ['value, min, max', 'The value and the ends of its scale.', 'min is 0'],
    ['limit', 'Marks where the safe part ends. Past it, the ring turns red and screen readers are told.', 'none'],
    ['note', 'A short line below. Say the problem in words, never with colour alone.', 'none'],
  ],
}

export function Try() {
  const [heat, setHeat] = useState(1040)
  return (
    <div className="grid justify-items-center gap-6">
      <Gauge label="Kiln 4" value={heat} max={1300} limit={1100} format={(n) => `${n.toLocaleString('en-GB')} °C`} note={heat > 1100 ? 'Too hot, turn it down' : 'Safe up to 1,100 °C'} />
      <Slider className="w-64" label="Heat" min={0} max={1300} step={10} format={(n) => `${n.toLocaleString('en-GB')} °C`} value={heat} onChange={setHeat} />
    </div>
  )
}

export function Row() {
  return (
    <div className="flex flex-wrap justify-center gap-8">
      <Gauge label="Warehouse" value={78} max={100} limit={90} format={(n) => `${n}%`} note="Room for 3,500 tiles" />
      <Gauge label="Drying room" value={72} max={100} limit={65} format={(n) => `${n}%`} note="Too damp, open the vents" />
    </div>
  )
}
