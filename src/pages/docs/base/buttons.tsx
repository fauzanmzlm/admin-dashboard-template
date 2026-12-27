import { CaretDownIcon, DownloadSimpleIcon, PlusIcon, PrinterIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button, ButtonGroup } from '@/ui/button'
import { Menu } from '@/ui/menu'
import { toast } from '@/ui/toast'
import { press } from '../keys'
import { flag, type Page, pick, props, text } from '../types'

export const page: Page = {
  when: 'Use one primary button on a screen, for the thing people came to do. Say exactly what happens: "Schedule firing", not "Submit". To go to another page, use a link.',
  bench: {
    controls: [text('children', 'Text', 'Schedule firing'), pick('look', 'Look', ['primary', 'secondary', 'quiet', 'danger', 'erase', 'success', 'success-pale', 'warning', 'warning-pale', 'info', 'info-pale']), pick('size', 'Size', ['small', 'medium', 'large'], 'medium'), flag('busy', 'Busy'), flag('disabled', 'Disabled')],
    show: ({ children, ...v }) => <Button {...v}>{children}</Button>,
    code: ({ children, ...v }) => `<Button${props(v, { look: 'primary', size: 'medium' })}>${children}</Button>`,
  },
  examples: [
    { show: 'Looks', title: 'Four looks', note: 'From the most to the least important, then one for actions that remove things.' },
    { show: 'Colours', title: 'Colours with a meaning', note: 'Green says yes, yellow asks for care, red takes something away, and light blue tells more. The words still have to say it, because not everyone sees the colour.' },
    { show: 'Icons', title: 'With icons', note: 'A button with only an icon needs a name for screen readers.' },
    { show: 'Saving', title: 'Busy while it saves', note: 'It keeps its place for keyboard users, and ignores a second press.' },
    { show: 'Group', title: 'Group' },
    { show: 'Split', title: 'Split button', note: 'The usual action, with the others one press away.' },
  ],
  states: [
    { name: 'Normal', show: <Button>Save changes</Button> },
    { name: 'Pointed at', like: 'pointed', show: <Button>Save changes</Button> },
    { name: 'Focused', like: 'focused', show: <Button>Save changes</Button> },
    { name: 'Busy', show: <Button busy>Save changes</Button> },
    { name: 'Disabled', show: <Button disabled>Save changes</Button> },
    { name: 'Secondary', show: <Button look="secondary">Print</Button> },
    { name: 'Secondary, pointed at', like: 'pointed', show: <Button look="secondary">Print</Button> },
    { name: 'Quiet, pointed at', like: 'pointed', show: <Button look="quiet">Cancel</Button> },
    { name: 'Danger, pointed at', like: 'pointed', show: <Button look="danger">Remove</Button> },
  ],
  keys: press,
  options: [
    ['look', 'primary, secondary, quiet, danger, or erase for the last step before something is deleted. Also success, warning and info, each with -pale for a softer one.', 'primary'],
    ['size', 'small, medium or large.', 'medium'],
    ['busy', 'Shows a spinner and ignores presses.'],
    ['icon', 'Makes it square, for a single icon. Add an aria-label.'],
    ['disabled', 'Turns it off. Say why, close by.'],
  ],
}

export function Looks() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button>Schedule firing</Button>
      <Button look="secondary">Save draft</Button>
      <Button look="quiet">Cancel</Button>
      <Button look="danger">Delete order</Button>
    </div>
  )
}

export function Colours() {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap justify-center gap-3">
        <Button look="success">Approve</Button>
        <Button look="warning">Pause firing</Button>
        <Button look="erase">Delete order</Button>
        <Button look="info">See how it works</Button>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button look="success-pale">Approve</Button>
        <Button look="warning-pale">Pause firing</Button>
        <Button look="danger">Delete order</Button>
        <Button look="info-pale">See how it works</Button>
      </div>
    </div>
  )
}

export function Icons() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button><PlusIcon aria-hidden /> New order</Button>
      <Button look="secondary"><DownloadSimpleIcon aria-hidden /> Export</Button>
      <Button look="secondary" icon aria-label="Print"><PrinterIcon /></Button>
    </div>
  )
}

export function Saving() {
  const [busy, setBusy] = useState(false)
  const save = () => {
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      toast('Price list saved')
    }, 1400)
  }
  return <Button busy={busy} onClick={save}>{busy ? 'Saving' : 'Save price list'}</Button>
}

export function Group() {
  const [range, setRange] = useState('Week')
  return (
    <ButtonGroup label="Time range">
      {['Day', 'Week', 'Month'].map((r) => (
        <Button key={r} look="secondary" aria-pressed={range === r} className="aria-pressed:bg-fill-strong" onClick={() => setRange(r)}>{r}</Button>
      ))}
    </ButtonGroup>
  )
}

export function Split() {
  return (
    <div className="inline-flex gap-px">
      <Button className="rounded-e-none" onClick={() => toast('Order 48209 shipped')}>Ship order</Button>
      <Menu
        align="end"
        trigger={<Button icon aria-label="More ways to ship" className="rounded-s-none"><CaretDownIcon /></Button>}
        entries={[{ label: 'Ship part of it', run: () => toast('Choose what to ship') }, { label: 'Ship next week', run: () => toast('Shipping moved to next week') }]}
      />
    </div>
  )
}
