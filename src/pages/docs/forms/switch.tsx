import { useState } from 'react'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { toast } from '@/ui/toast'
import { flag, type Page, props, text } from '../types'

export const page: Page = {
  when: 'Use it for a setting that takes effect straight away. If there is a save button, use a checkbox.',
  bench: {
    controls: [text('children', 'Text', 'Email me when a kiln is ready'), text('hint', 'Hint', 'About four emails a day'), flag('disabled', 'Disabled')],
    show: ({ children, ...v }) => <div className="w-full max-w-sm"><Switch {...v}>{children}</Switch></div>,
    code: ({ children, ...v }) => `<Switch${props(v)}>${children}</Switch>`,
  },
  examples: [
    { show: 'Settings', title: 'A group of settings' },
    { show: 'Opens', title: 'Opens more settings', note: 'What belongs to it only shows while it is on.' },
    { show: 'Slow', title: 'When saving can fail', note: 'It changes at once, and goes back with a reason if the server says no.' },
  ],
  states: [
    { name: 'Off', show: <Switch>New orders</Switch> },
    { name: 'On', show: <Switch checked>New orders</Switch> },
    { name: 'Focused', like: 'focused', show: <Switch checked>New orders</Switch> },
    { name: 'Disabled', show: <Switch disabled checked>New orders</Switch> },
  ],
  keys: [[['Tab'], 'Moves to the next one'], [['Space', 'Enter'], 'Turns it on or off']],
  options: [
    ['checked, onCheckedChange', 'Controls it yourself.', 'it keeps track by itself'],
    ['hint', 'A second line that says what it does.'],
    ['disabled', 'Turns it off.'],
  ],
}

export function Settings() {
  const [on, setOn] = useState(['Late payments'])
  const flip = (name: string, now: boolean) => {
    setOn(now ? [...on, name] : on.filter((n) => n !== name))
    toast(`${name} ${now ? 'on' : 'off'}`)
  }
  return (
    <div role="group" aria-label="Emails" className="grid w-full max-w-sm divide-y divide-line *:py-3">
      {['New orders', 'Late payments', 'Weekly summary'].map((name) => <Switch key={name} checked={on.includes(name)} onCheckedChange={(now) => flip(name, now)}>{name}</Switch>)}
    </div>
  )
}

export function Opens() {
  const [on, setOn] = useState(true)
  const [at, setAt] = useState('08:00')
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Switch hint="One email with everything from the day before" checked={on} onCheckedChange={setOn}>Daily summary</Switch>
      {on && <Select className="max-w-40" label="Send it at" value={at} onChange={setAt} options={['07:00', '08:00', '09:00'].map((t) => ({ value: t, label: t }))} />}
    </div>
  )
}

export function Slow() {
  const [on, setOn] = useState(false)
  const change = (next: boolean) => {
    setOn(next)
    // Ask your own server here. The demo always says no.
    setTimeout(() => {
      setOn(!next)
      toast('Not saved', { bad: true, detail: 'Kiln 2 is firing. Try again after 15:45.' })
    }, 900)
  }
  return <div className="w-full max-w-sm"><Switch hint="Keeps the kiln warm between firings" checked={on} onCheckedChange={change}>Standby for kiln 2</Switch></div>
}
