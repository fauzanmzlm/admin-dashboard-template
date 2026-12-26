import { useState } from 'react'
import { Slider } from '@/ui/slider'
import { flag, type Page, text } from '../types'

function Heat({ label, disabled }: { label: string; disabled: boolean }) {
  const [heat, setHeat] = useState(1040)
  return <Slider className="max-w-sm" label={label} disabled={disabled} min={900} max={1200} step={10} format={(n) => `${n} °C`} value={heat} onChange={setHeat} />
}

export const page: Page = {
  when: 'Use it when a rough value is fine and seeing the range helps. When the exact number matters, use a stepper or a text field.',
  bench: {
    controls: [text('label', 'Label', 'Kiln heat'), flag('disabled', 'Disabled')],
    show: (v) => <Heat label={String(v.label)} disabled={!!v.disabled} />,
    code: (v) => `<Slider\n  label="${v.label}"${v.disabled ? '\n  disabled' : ''}\n  min={900}\n  max={1200}\n  step={10}\n  format={(n) => \`\${n} °C\`}\n  value={heat}\n  onChange={setHeat}\n/>`,
  },
  examples: [
    { show: 'PriceRange', title: 'A range', note: 'Give it two numbers and it gets two handles.' },
    { show: 'Marks', title: 'With marks', note: 'It only stops on the marked values.' },
    { show: 'Answer', title: 'With the answer beside it', note: 'Show what the number means, not only the number.' },
  ],
  states: [
    { name: 'Normal', show: <Slider label="Heat" min={900} max={1200} value={1040} onChange={() => {}} /> },
    { name: 'Range', show: <Slider label="Price" value={[20, 70]} onChange={() => {}} /> },
    { name: 'Disabled', show: <Slider disabled label="Heat" min={900} max={1200} value={1040} onChange={() => {}} /> },
  ],
  keys: [[['←', '→'], 'One step'], [['Page Up', 'Page Down'], 'A bigger step'], [['Home', 'End'], 'The lowest or the highest']],
  options: [
    ['label', 'Always needed.'],
    ['value, onChange', 'One number, or two for a range.'],
    ['min, max, step', 'The ends of the line, and how far each move goes.', '0, 100 and 1'],
    ['format', 'Writes the number for people, such as RM40. Screen readers say it too.', 'the plain number'],
    ['marks', 'Values to write under the line.', 'none'],
  ],
}

export function PriceRange() {
  const [price, setPrice] = useState<[number, number]>([4, 7])
  return <Slider className="max-w-sm" label="Price for one tile" min={2} max={12} step={0.5} format={(n) => `RM${n.toFixed(2)}`} value={price} onChange={setPrice} />
}

export function Marks() {
  const [spare, setSpare] = useState(10)
  return <Slider className="max-w-sm" label="Spare tiles for cuts" max={20} step={5} marks={[0, 5, 10, 15, 20]} format={(n) => `${n}%`} value={spare} onChange={setSpare} />
}

export function Answer() {
  const [area, setArea] = useState(12)
  // 51 tiles of 14 cm cover a square metre, and one in ten is spare.
  const boxes = Math.ceil((area * 51 * 1.1) / 25)
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Slider label="Size of the floor" min={2} max={60} format={(n) => `${n} m²`} value={area} onChange={setArea} />
      <p role="status">You need <b className="font-[560]">{boxes} boxes</b>, with one in ten to spare.</p>
    </div>
  )
}
