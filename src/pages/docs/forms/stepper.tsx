import { useState } from 'react'
import { Tile } from '@/demo/tiles'
import { price } from '@/lib/format'
import { Stepper } from '@/ui/stepper'
import { flag, type Page, text } from '../types'

function Boxes({ label, unit, disabled }: { label: string; unit: string; disabled: boolean }) {
  const [boxes, setBoxes] = useState(2)
  return <Stepper label={label} unit={unit} disabled={disabled} value={boxes} onChange={setBoxes} />
}

export const page: Page = {
  when: 'Use it for a small number that people nudge up or down. For a large number, such as a price, a text field is quicker.',
  bench: {
    controls: [text('label', 'Label', 'Boxes'), text('unit', 'Unit', ''), flag('disabled', 'Disabled')],
    show: (v) => <Boxes label={String(v.label)} unit={String(v.unit)} disabled={!!v.disabled} />,
    code: (v) => `<Stepper label="${v.label}"${v.unit ? ` unit="${v.unit}"` : ''}${v.disabled ? ' disabled' : ''} value={boxes} onChange={setBoxes} />`,
  },
  examples: [
    { show: 'Heat', title: 'Bigger steps and a unit', note: 'It stops at the lowest and highest heat the kiln can take.' },
    { show: 'InOrder', title: 'In an order line' },
    { show: 'Stock', title: 'With what is left', note: 'The hint says why it stops.' },
  ],
  states: [
    { name: 'Normal', show: <Stepper label="Boxes" value={2} onChange={() => {}} /> },
    { name: 'Pointed at', like: 'pointed', show: <Stepper label="Boxes" value={2} onChange={() => {}} /> },
    { name: 'At the lowest', show: <Stepper label="Boxes" value={1} onChange={() => {}} /> },
    { name: 'Error', show: <Stepper label="Boxes" value={9} error="Only 6 are left" onChange={() => {}} /> },
    { name: 'Disabled', show: <Stepper label="Boxes" disabled value={2} onChange={() => {}} /> },
  ],
  keys: [[['↑', '↓'], 'One step up or down'], [['Shift'], 'Hold it for bigger steps'], [['Home', 'End'], 'The lowest or the highest']],
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['min, max', 'The lowest and highest number.', '1 and 99'],
    ['step', 'How much each press adds.', '1'],
    ['unit', 'Written after the number.', 'none'],
    ['hint, error', 'The same as on a text field.'],
  ],
}

export function Heat() {
  const [heat, setHeat] = useState(980)
  return <Stepper label="Kiln heat" hint="From 900 to 1,200" unit="°C" min={900} max={1200} step={10} value={heat} onChange={setHeat} />
}

export function InOrder() {
  const [boxes, setBoxes] = useState(3)
  return (
    <div className="flex w-full max-w-md flex-wrap items-center gap-x-4 gap-y-3">
      <Tile id="alfama" className="size-12 rounded-md" />
      <div className="flex-1">
        <p className="font-[560]">Alfama arc</p>
        <p className="text-ink-2">25 tiles in a box</p>
      </div>
      <Stepper hideLabel label="Boxes of Alfama arc" value={boxes} onChange={setBoxes} />
      <output className="w-20 text-end font-[560]">{price(boxes * 25 * 5.5)}</output>
    </div>
  )
}

export function Stock() {
  const [boxes, setBoxes] = useState(5)
  return <Stepper label="Boxes of Tejo leaf" max={6} hint={boxes === 6 ? 'That is all we have until 12 January' : '6 in stock'} value={boxes} onChange={setBoxes} />
}
