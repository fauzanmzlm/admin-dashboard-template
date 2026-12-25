import { useState } from 'react'
import { Checkbox } from '@/ui/checkbox'
import { TextField } from '@/ui/field'
import { Fieldset } from '@/ui/section'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when several fields answer one question, such as an address or a set of tick boxes. Screen readers say its title before each field. For a whole part of a page, use a section.',
  examples: [
    { show: 'Address', title: 'In a frame' },
    { show: 'Places', title: 'Without a frame', note: 'For tick boxes that share one question.' },
    { show: 'Switched', title: 'Switched off together', note: 'Tick the box and the whole address goes grey.' },
  ],
  options: [
    ['title', 'The question the fields answer together.'],
    ['hint', 'A line of help under the title.'],
    ['look', 'frame or plain.', 'frame'],
    ['disabled', 'Switches off every field inside.'],
  ],
}

const fields = (
  <div className="grid grid-cols-3 gap-3">
    <TextField className="col-span-3" label="Street and number" autoComplete="off" />
    <TextField label="Postcode" autoComplete="off" />
    <TextField className="col-span-2" label="City" autoComplete="off" />
  </div>
)

export function Address() {
  return <Fieldset title="Where it goes" hint="The driver calls half an hour before." className="w-full max-w-md">{fields}</Fieldset>
}

export function Places() {
  return (
    <Fieldset look="plain" title="Where will you use them?">
      <div className="grid gap-1">{['Indoor floor', 'Indoor wall', 'Outdoors', 'Pool'].map((p) => <Checkbox key={p}>{p}</Checkbox>)}</div>
    </Fieldset>
  )
}

export function Switched() {
  const [same, setSame] = useState(true)
  return (
    <div className="grid w-full max-w-md gap-4">
      <Checkbox checked={same} onCheckedChange={setSame}>Send the invoice to the same address</Checkbox>
      <Fieldset title="Invoice address" disabled={same}>{fields}</Fieldset>
    </div>
  )
}
