import { useState } from 'react'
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
  examples: [{ show: 'Settings', title: 'A group of settings' }],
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
