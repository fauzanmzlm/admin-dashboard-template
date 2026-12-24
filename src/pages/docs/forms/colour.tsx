import { useState } from 'react'
import { ColourField } from '@/ui/colour-field'
import { flag, type Page, text } from '../types'

function Try({ label, hint, disabled }: { label: string; hint: string; disabled: boolean }) {
  const [colour, setColour] = useState('#1f3fb5')
  return <ColourField className="w-full max-w-48" {...{ label, hint, disabled }} value={colour} onChange={setColour} />
}

export const page: Page = {
  when: 'Use it when any colour is allowed. If you only offer a few, show them as swatches with the radio, so nobody has to mix.',
  bench: {
    controls: [text('label', 'Label', 'Main colour'), text('hint', 'Hint', 'Press the square to mix one'), flag('disabled', 'Disabled')],
    show: (v) => <Try label={String(v.label)} hint={String(v.hint)} disabled={!!v.disabled} />,
    code: (v) => `<ColourField\n  label="${v.label}"\n  hint="${v.hint}"${v.disabled ? '\n  disabled' : ''}\n  value={colour}\n  onChange={setColour}\n/>`,
  },
  examples: [
    { show: 'Ready', title: 'With ready colours', note: 'Offer your own first. Most people want one of those.' },
    { show: 'Readable', title: 'Checked against white', note: 'Type #e3a72f, which is too light for words, to see what it says.' },
  ],
  states: [
    { name: 'Normal', show: <ColourField label="Colour" value="#1f3fb5" onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <ColourField label="Colour" value="#1f3fb5" onChange={() => {}} /> },
    { name: 'Error', show: <ColourField label="Colour" error="Too light to read on white" value="#f4e8b0" onChange={() => {}} /> },
    { name: 'Disabled', show: <ColourField label="Colour" disabled value="#1f3fb5" onChange={() => {}} /> },
  ],
  keys: [[['←', '→'], 'Less or more strength, in the square'], [['↑', '↓'], 'Lighter or darker, in the square'], [['Shift'], 'Hold it for bigger steps'], [['Esc'], 'Closes the box']],
  options: [
    ['value, onChange', 'A colour code, such as #1f3fb5.'],
    ['ready', 'Colours to offer first, each with a name.'],
    ['label, hint, error, size', 'The same as on a text field.'],
  ],
}

export function Ready() {
  const [colour, setColour] = useState('#85b59b')
  return <ColourField className="w-full max-w-48" label="Grout" value={colour} onChange={setColour} ready={[{ name: 'Tin white', value: '#f6f5ef' }, { name: 'Celadon', value: '#85b59b' }, { name: 'Cobalt', value: '#1f3fb5' }, { name: 'Iron', value: '#8a3a22' }, { name: 'Slate', value: '#4a5260' }]} />
}

/** How far a colour is from white, from 1 to 21. Small words need 4.5. */
function contrastWithWhite(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const part = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}

export function Readable() {
  const [colour, setColour] = useState('#8a3a22')
  const fine = contrastWithWhite(colour) >= 4.5
  return (
    <div className="grid w-full max-w-56 gap-4">
      <ColourField label="Colour for links" value={colour} onChange={setColour} error={fine ? undefined : 'Too light to read on white. Pick a darker one.'} />
      <p className="rounded-lg bg-white px-4 py-3 ring-1 ring-line" style={{ color: colour }}>See all orders</p>
    </div>
  )
}
