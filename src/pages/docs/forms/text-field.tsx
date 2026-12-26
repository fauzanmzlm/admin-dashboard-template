import { EnvelopeSimpleIcon, EyeIcon, EyeSlashIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/ui/button'
import { TextField } from '@/ui/field'
import { typing } from '../keys'
import { flag, type Page, props, text } from '../types'

export const page: Page = {
  when: 'Use it for anything people type on one line. Make the field about as wide as the answer. If there are only a few possible answers, use a select.',
  bench: {
    controls: [text('label', 'Label', 'Order reference'), text('hint', 'Hint', 'Printed on the delivery note'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <TextField className="w-full max-w-xs" label={String(v.label)} hint={String(v.hint)} error={String(v.error)} disabled={!!v.disabled} />,
    code: (v) => `<TextField${props(v)} />`,
  },
  examples: [
    { show: 'WithIcon', title: 'With an icon or unit' },
    { show: 'Password', title: 'Password' },
    { show: 'Checked', title: 'Checked when you leave it', note: 'The error says how to fix it, and clears as soon as it is right.' },
    { show: 'Sizes', title: 'Three sizes', note: 'Small for filters and tables, large for a page with one or two fields.' },
    { show: 'Marks', title: 'Required and optional', note: 'Mark whichever there are fewer of, not both.' },
    { show: 'Good', title: 'Looks good', note: 'Only for answers people doubt, such as a code. A tick on every field is noise.' },
    { show: 'Cleared', title: 'With a clear button' },
    { show: 'ReadOnly', title: 'To read, not to change', note: 'People can still select and copy it, which they cannot in a disabled field.' },
  ],
  states: [
    { name: 'Normal', show: <TextField label="Order reference" defaultValue="AZ-482" /> },
    { name: 'Focused', like: 'focused', show: <TextField label="Order reference" defaultValue="AZ-482" /> },
    { name: 'Looks good', show: <TextField label="Email" defaultValue="adam@yusof.example" good="We know this address" /> },
    { name: 'Error', show: <TextField label="Order reference" defaultValue="482" error="Start with AZ" /> },
    { name: 'Read only', show: <TextField label="Order reference" readOnly defaultValue="AZ-482" /> },
    { name: 'Disabled', show: <TextField label="Order reference" disabled defaultValue="AZ-482" /> },
  ],
  keys: typing,
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['hint', 'Help shown under the field.'],
    ['error', 'What is wrong and how to fix it. Takes the place of the hint.'],
    ['before, after', 'An icon, unit or button inside the field.'],
    ['hideLabel', 'Keeps the label for screen readers only.', 'shown above the field'],
  ],
}

export function WithIcon() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TextField hideLabel label="Search orders" placeholder="Search orders" before={<MagnifyingGlassIcon aria-hidden />} />
      <TextField label="Heat" defaultValue="980" inputMode="numeric" after="°C" />
    </div>
  )
}

export function Password() {
  const [shown, setShown] = useState(false)
  return (
    <TextField
      className="w-full max-w-xs"
      label="Password"
      hint="At least 10 characters"
      type={shown ? 'text' : 'password'}
      autoComplete="new-password"
      after={<Button look="quiet" size="small" icon className="-me-2" aria-label={shown ? 'Hide password' : 'Show password'} onClick={() => setShown(!shown)}>{shown ? <EyeSlashIcon /> : <EyeIcon />}</Button>}
    />
  )
}

export function Checked() {
  const [email, setEmail] = useState('adam@yusof')
  const [left, setLeft] = useState(true)
  const wrong = left && !/^\S+@\S+\.\S+$/.test(email)
  return (
    <TextField
      className="w-full max-w-xs"
      label="Email"
      type="email"
      before={<EnvelopeSimpleIcon aria-hidden />}
      value={email}
      onValueChange={setEmail}
      onBlur={() => setLeft(true)}
      error={wrong ? 'Add the ending, such as .com' : undefined}
    />
  )
}

export function Sizes() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TextField size="small" label="Small" defaultValue="Kiln 2" />
      <TextField label="Medium" defaultValue="Kiln 2" />
      <TextField size="large" label="Large" defaultValue="Kiln 2" />
    </div>
  )
}

export function Marks() {
  return (
    <div className="grid w-full max-w-xs gap-4">
      <TextField mark="required" label="Company" autoComplete="organization" />
      <TextField mark="optional" label="SST number" autoComplete="off" />
    </div>
  )
}

export function Good() {
  const [code, setCode] = useState('AZUL10')
  const real = code.trim().toUpperCase() === 'AZUL10'
  return <TextField className="w-full max-w-xs" label="Discount code" autoComplete="off" hint="Printed on your last invoice" value={code} onValueChange={setCode} good={real ? '10% off this order' : undefined} />
}

export function Cleared() {
  const [words, setWords] = useState('Sireh leaf')
  return <TextField className="w-full max-w-xs" label="Find a tile" before={<MagnifyingGlassIcon aria-hidden />} value={words} onValueChange={setWords} onClear={() => setWords('')} />
}

export function ReadOnly() {
  return <TextField className="w-full max-w-xs" readOnly label="Customer number" hint="We gave you this one" defaultValue="C-10482" />
}
