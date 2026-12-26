import { useState } from 'react'
import { TextArea, TextField } from '@/ui/field'
import { RadioPick } from '@/ui/radio'
import { Select } from '@/ui/select'
import { Stepper } from '@/ui/stepper'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when an answer makes some questions pointless. Put the new question right under the answer that opened it, and keep what was typed if people change their mind.',
  examples: [
    { show: 'Under', title: 'Right under the answer', note: 'The line at the side shows which answer the question belongs to.' },
    { show: 'Different', title: 'A different set for each answer' },
    { show: 'OtherAnswer', title: 'When the answer is “other”', note: 'Give people room for an answer you did not think of.' },
  ],
  keys: [[['Tab'], 'Goes straight to the question that just opened']],
}

export function Under() {
  const [lift, setLift] = useState('no')
  const [floor, setFloor] = useState(2)
  const [notes, setNotes] = useState('')
  return (
    <div className="grid w-full max-w-sm gap-4">
      <RadioPick label="Can the driver use a lift?" look="dots" value={lift} onChange={setLift} options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No, there are stairs' }, { value: 'ground', label: "It's on the ground floor" }]} />
      {lift === 'no' && (
        <div className="grid gap-4 border-s-2 border-line ps-4">
          <Stepper label="Which floor?" hint="Two people carry from the third floor up" max={12} value={floor} onChange={setFloor} />
          <TextArea label="Anything narrow or steep?" mark="optional" rows={2} value={notes} onChange={setNotes} />
        </div>
      )}
    </div>
  )
}

export function Different() {
  const [who, setWho] = useState('home')
  return (
    <div className="grid w-full max-w-sm gap-4">
      <RadioPick label="Who is it for?" look="chips" value={who} onChange={setWho} options={[{ value: 'home', label: 'My home' }, { value: 'company', label: 'A company' }]} />
      {who === 'home' ? (
        <TextField key="home" label="Your name" autoComplete="name" />
      ) : (
        <>
          <TextField key="company" label="Company" autoComplete="organization" />
          <TextField label="SST number" mark="optional" hint="Leave it empty and we add SST" autoComplete="off" className="max-w-52" />
        </>
      )}
    </div>
  )
}

export function OtherAnswer() {
  const [from, setFrom] = useState<string>()
  const [other, setOther] = useState('')
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Select label="How did you hear about us?" value={from} onChange={setFrom} options={['A friend', 'A magazine', 'A showroom', 'Somewhere else'].map((o) => ({ value: o, label: o }))} />
      {from === 'Somewhere else' && <TextField label="Where?" mark="optional" autoComplete="off" value={other} onValueChange={setOther} />}
    </div>
  )
}
