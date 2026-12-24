import { StorefrontIcon, TruckIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { RadioPick } from '@/ui/radio'
import { oneOf } from '../keys'
import { type Page, pick, text } from '../types'

type Look = 'dots' | 'rows' | 'chips'
const finishes = [
  { value: 'gloss', label: 'Gloss', note: 'Easiest to wipe clean' },
  { value: 'satin', label: 'Satin', note: 'Soft shine, hides water marks' },
  { value: 'matt', label: 'Matt', note: 'Best underfoot' },
]

function Finish({ label, look, error }: { label: string; look: Look; error: string }) {
  const [finish, setFinish] = useState('gloss')
  return <div className="w-full max-w-xs"><RadioPick label={label} look={look} error={error || undefined} options={finishes.map((f) => (look === 'chips' ? { ...f, note: undefined } : f))} value={finish} onChange={setFinish} /></div>
}

export const page: Page = {
  when: 'Use it to pick one of two to five choices, when seeing them all helps. With more, use a select. If people can pick several, use checkboxes.',
  bench: {
    controls: [pick('look', 'Look', ['dots', 'rows', 'chips']), text('label', 'Label', 'Finish'), text('error', 'Error', '')],
    show: (v) => <Finish label={String(v.label)} look={v.look as Look} error={String(v.error)} />,
    code: (v) => `<RadioPick\n  label="${v.label}"\n  look="${v.look}"${v.error ? `\n  error="${v.error}"` : ''}\n  options={[\n    { value: 'gloss', label: 'Gloss', note: 'Easiest to wipe clean' },\n    { value: 'satin', label: 'Satin', note: 'Soft shine, hides water marks' },\n  ]}\n  value={finish}\n  onChange={setFinish}\n/>`,
  },
  examples: [
    { show: 'WithArt', title: 'Rows with an icon', note: 'For choices that need a line of explanation.' },
    { show: 'Chips', title: 'Chips', note: 'For short answers. One that has run out stays in view.' },
    { show: 'Swatches', title: 'Colour swatches', note: 'The name of the colour shows beside the label, so nobody has to guess.' },
  ],
  states: [
    { name: 'Normal', show: <RadioPick look="dots" label="Finish" value="gloss" onChange={() => {}} options={finishes} /> },
    { name: 'Pointed at', like: 'pointed', show: <RadioPick look="dots" label="Finish" value="gloss" onChange={() => {}} options={finishes} /> },
    { name: 'Focused', like: 'focused', show: <RadioPick look="dots" label="Finish" value="gloss" onChange={() => {}} options={finishes} /> },
    { name: 'Error', show: <RadioPick look="dots" label="Finish" error="Choose one" onChange={() => {}} options={finishes} /> },
    { name: 'One not available', show: <RadioPick look="chips" label="Size" value="14" onChange={() => {}} options={[{ value: '14', label: '14 cm' }, { value: '30', label: '30 cm', disabled: true }]} /> },
  ],
  keys: oneOf,
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['look', 'dots, rows, chips or swatches.', 'rows'],
    ['options', 'Each has a value and label, and can have a note, picture or colour, or be disabled.'],
    ['value', 'The chosen value.', 'nothing is chosen yet'],
    ['error', 'What is wrong and how to fix it.'],
    ['hideLabel', 'Keeps the label for screen readers only.', 'shown above'],
  ],
}

export function WithArt() {
  const [way, setWay] = useState('truck')
  return (
    <div className="w-full max-w-sm">
      <RadioPick
        label="How should we send it?"
        value={way}
        onChange={setWay}
        options={[
          { value: 'truck', label: 'Deliver it', note: 'Four to six days, €40', art: <TruckIcon size={22} aria-hidden /> },
          { value: 'shop', label: 'Collect from Porto', note: 'Ready on 28 December, free', art: <StorefrontIcon size={22} aria-hidden /> },
        ]}
      />
    </div>
  )
}

export function Chips() {
  const [size, setSize] = useState('14')
  return <RadioPick label="Size" look="chips" value={size} onChange={setSize} options={[{ value: '10', label: '10 cm' }, { value: '14', label: '14 cm' }, { value: '20', label: '20 cm' }, { value: '30', label: '30 cm', disabled: true }]} />
}

export function Swatches() {
  const [glaze, setGlaze] = useState('celadon')
  return (
    <RadioPick
      label="Glaze"
      look="swatches"
      value={glaze}
      onChange={setGlaze}
      options={[
        { value: 'cobalt', label: 'Cobalt', colour: '#1F3FB5' },
        { value: 'ochre', label: 'Ochre', colour: '#E3A72F' },
        { value: 'celadon', label: 'Celadon', colour: '#86B59C' },
        { value: 'iron', label: 'Iron', colour: '#8A3B22' },
      ]}
    />
  )
}
