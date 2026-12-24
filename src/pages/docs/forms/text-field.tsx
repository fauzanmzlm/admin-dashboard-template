import { EnvelopeSimpleIcon, EyeIcon, EyeSlashIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/ui/button'
import { TextField } from '@/ui/field'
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
  ],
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
  const [email, setEmail] = useState('ade@oduya')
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
