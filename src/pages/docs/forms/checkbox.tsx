import { useState } from 'react'
import { Checkbox } from '@/ui/checkbox'
import { flag, type Page, props, text } from '../types'

export const page: Page = {
  when: 'Use it to pick any number from a list, or to agree to something before saving. For a setting that takes effect at once, use a switch.',
  bench: {
    controls: [text('children', 'Text', 'Include samples'), flag('indeterminate', 'Partly on'), flag('disabled', 'Disabled')],
    show: ({ children, ...v }) => <Checkbox defaultChecked {...v}>{children}</Checkbox>,
    code: ({ children, ...v }) => `<Checkbox defaultChecked${props(v)}>${children}</Checkbox>`,
  },
  examples: [{ show: 'All', title: 'Choosing all', note: 'The top one shows a dash when only some are on.' }],
  options: [
    ['checked, onCheckedChange', 'Controls it yourself.', 'it keeps track by itself'],
    ['defaultChecked', 'Starts on.', 'starts off'],
    ['indeterminate', 'Shows a dash, for when only some of a group are on.'],
    ['children', 'The text beside it. Without text, add an aria-label.'],
  ],
}

export function All() {
  const kilns = ['Kiln 1', 'Kiln 2', 'Kiln 3']
  const [on, setOn] = useState(['Kiln 1'])
  return (
    <div role="group" aria-label="Kilns" className="grid gap-2.5">
      <Checkbox checked={on.length === kilns.length} indeterminate={on.length > 0 && on.length < kilns.length} onCheckedChange={(all) => setOn(all ? kilns : [])}>All kilns</Checkbox>
      <div className="grid gap-2.5 ps-7">
        {kilns.map((k) => <Checkbox key={k} checked={on.includes(k)} onCheckedChange={(add) => setOn(add ? [...on, k] : on.filter((x) => x !== k))}>{k}</Checkbox>)}
      </div>
    </div>
  )
}
