import { useState } from 'react'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { toast } from '@/ui/toast'
import { flag, type Page, props, text } from '../types'

export const page: Page = {
  when: 'Use it to pick any number from a list, or to agree to something before saving. For a setting that takes effect at once, use a switch.',
  bench: {
    controls: [text('children', 'Text', 'Include samples'), flag('indeterminate', 'Partly on'), flag('disabled', 'Disabled')],
    show: ({ children, ...v }) => <Checkbox defaultChecked {...v}>{children}</Checkbox>,
    code: ({ children, ...v }) => `<Checkbox defaultChecked${props(v)}>${children}</Checkbox>`,
  },
  examples: [
    { show: 'All', title: 'Choosing all', note: 'The top one shows a dash when only some are on.' },
    { show: 'Agree', title: 'Agreeing before you go on', note: 'Leave the button on, and explain when the tick is missing.' },
    { show: 'Extras', title: 'With a price', note: 'The total follows what is ticked.' },
  ],
  states: [
    { name: 'Off', show: <Checkbox>Samples</Checkbox> },
    { name: 'On', show: <Checkbox checked>Samples</Checkbox> },
    { name: 'Partly on', show: <Checkbox indeterminate>Samples</Checkbox> },
    { name: 'Pointed at', like: 'pointed', show: <Checkbox>Samples</Checkbox> },
    { name: 'Focused', like: 'focused', show: <Checkbox checked>Samples</Checkbox> },
    { name: 'Error', show: <Checkbox aria-invalid>Samples</Checkbox> },
    { name: 'Disabled', show: <Checkbox disabled checked>Samples</Checkbox> },
  ],
  keys: [[['Tab'], 'Moves to the next one'], [['Space'], 'Ticks it, or takes the tick away']],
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

export function Agree() {
  const [agreed, setAgreed] = useState(false)
  const [tried, setTried] = useState(false)
  const missing = tried && !agreed
  return (
    <form
      className="grid justify-items-start gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (agreed) toast('Order placed')
      }}
    >
      <div>
        <Checkbox checked={agreed} onCheckedChange={setAgreed} aria-invalid={missing} aria-describedby={missing ? 'cut-error' : undefined}>I know that cut tiles can't be sent back</Checkbox>
        {missing && <p id="cut-error" role="alert" className="mt-1.5 text-[0.8125rem] text-bad">Tick this first, so there are no surprises</p>}
      </div>
      <Button type="submit">Place order</Button>
    </form>
  )
}

const extras = [{ name: 'Grout in a matching colour', cost: 14 }, { name: 'Edge strips', cost: 22 }, { name: 'Two spare boxes', cost: 275 }]

export function Extras() {
  const [on, setOn] = useState(['Edge strips'])
  const total = extras.filter((x) => on.includes(x.name)).reduce((sum, x) => sum + x.cost, 0)
  return (
    <div role="group" aria-label="Extras" className="grid w-full max-w-xs gap-3">
      {extras.map((x) => (
        <div key={x.name} className="flex justify-between gap-4">
          <Checkbox checked={on.includes(x.name)} onCheckedChange={(add) => setOn(add ? [...on, x.name] : on.filter((n) => n !== x.name))}>{x.name}</Checkbox>
          <span className="text-ink-2">RM{x.cost}</span>
        </div>
      ))}
      <p role="status" className="flex justify-between border-t border-line pt-3 font-[560]"><span>Extras</span>RM{total}</p>
    </div>
  )
}
