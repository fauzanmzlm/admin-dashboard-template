import { useState } from 'react'
import { DateField } from '@/ui/date-field'
import { TextField } from '@/ui/field'
import { MyKadField } from '@/ui/mykad-field'
import { typing } from '../keys'
import type { Page } from '../types'

const today = '2026-12-24'

export const page: Page = {
  when: 'Ask for it only when the law or a bank needs it, and say why. For everything else an email address or a phone number is enough. Treat the number as private: never put it in a link or a file name.',
  examples: [
    { show: 'Alone', title: 'On its own', note: 'Dashes are added for you. Change a digit in the middle and the cursor stays where it is.' },
    { show: 'FillsIn', title: 'Fills in the birthday', note: 'Type 900214-08-5432. The birthday follows, and people can still change it.', wide: true },
  ],
  states: [
    { name: 'Normal', show: <MyKadField today={today} value="" onChange={() => {}} /> },
    { name: 'Whole', show: <MyKadField today={today} value="900214-08-5432" onChange={() => {}} /> },
    { name: 'Not possible', show: <MyKadField today={today} value="901414-08-5432" onChange={() => {}} /> },
    { name: 'Disabled', show: <MyKadField disabled today={today} value="900214-08-5432" onChange={() => {}} /> },
  ],
  keys: typing,
  options: [
    ['value, onChange', 'The number with its dashes. onChange also gives the birthday once the number is whole.'],
    ['today', 'Decides between 1926 and 2026 for the year.', 'the real date'],
    ['label, hint, error', 'The same as on a text field.'],
  ],
}

export function Alone() {
  const [number, setNumber] = useState('')
  return <MyKadField className="w-full max-w-xs" today={today} value={number} onChange={setNumber} />
}

export function FillsIn() {
  const [name, setName] = useState('')
  const [number, setNumber] = useState('')
  const [born, setBorn] = useState<string>()
  return (
    <div className="mx-auto grid max-w-lg items-start gap-4 sm:grid-cols-2">
      <TextField className="sm:col-span-2" label="Name, as on the card" autoComplete="name" value={name} onValueChange={setName} />
      <MyKadField today={today} value={number} onChange={(next, birthday) => { setNumber(next); if (birthday) setBorn(birthday) }} />
      <DateField label="Date of birth" today={today} max={today} value={born} onChange={setBorn} />
    </div>
  )
}
