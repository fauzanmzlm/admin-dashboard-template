import { useState } from 'react'
import { Alert } from '@/ui/alert'
import { Button } from '@/ui/button'
import { toast } from '@/ui/toast'
import { flag, type Page, pick, props, text } from '../types'

export const page: Page = {
  when: 'Use an alert for something that stays true until it is dealt with. To confirm something that just happened, use a notification. If people must answer before going on, use a modal.',
  bench: {
    controls: [text('title', 'Title', 'Kiln 2 needs a service'), text('children', 'Text', 'Book it before 4 January, or firing stops.'), pick('tone', 'Tone', ['info', 'good', 'warn', 'bad'], 'warn'), flag('onClose', 'Close button'), flag('banner', 'Banner')],
    show: ({ children, title, onClose, ...v }) => <Alert {...v} title={String(title)} onClose={onClose ? () => toast('Closed') : undefined}>{children}</Alert>,
    code: ({ children, onClose, ...v }) => `<Alert${props(v, { tone: 'info' })}${onClose ? ' onClose={close}' : ''}>\n  ${children}\n</Alert>`,
  },
  examples: [
    { show: 'Tones', title: 'Four tones', note: 'The icon and the words carry the meaning, so it works without colour too.', wide: true },
    { show: 'WithActions', title: 'With actions', note: 'Offer the fix right there.', wide: true },
    { show: 'Closable', title: 'Can be closed', wide: true },
    { show: 'Banner', title: 'Across a page', wide: true },
  ],
  states: [
    { name: 'Info', show: <Alert tone="info" title="Kiln 3 is resting" /> },
    { name: 'Good', show: <Alert tone="good" title="Order sent" /> },
    { name: 'Warning', show: <Alert tone="warn" title="Tin is running low" /> },
    { name: 'Bad', show: <Alert tone="bad" title="Payment failed" /> },
  ],
  keys: [[['Tab'], 'Moves to its buttons'], [['Enter', 'Space'], 'Presses one, or closes the alert']],
  options: [
    ['title', 'What happened, in a few words.'],
    ['tone', 'info, good, warn or bad.', 'info'],
    ['actions', 'Buttons under the text.'],
    ['onClose', 'Adds a close button and runs when it is pressed.', 'the alert stays'],
    ['banner', 'Runs edge to edge.', 'a rounded box'],
    ['live', 'Read out at once by screen readers. For alerts that appear after an action.', 'read in page order'],
  ],
}

export function Tones() {
  return (
    <div className="grid gap-3">
      <Alert title="Prices change on 1 January">Orders placed before then keep the old price.</Alert>
      <Alert tone="good" title="Hotel Bayu has paid">RM18,560 arrived this morning. The order can ship.</Alert>
      <Alert tone="warn" title="Sireh leaf is running low">860 left, which is about four days of sales.</Alert>
      <Alert tone="bad" title="The payment didn't go through">Linh Tran's bank refused RM571. Ask for another card.</Alert>
    </div>
  )
}

export function WithActions() {
  return (
    <Alert
      tone="warn"
      title="Three pallets have no driver"
      actions={
        <>
          <Button size="small" onClick={() => toast('Driver booked for Tuesday')}>Book a driver</Button>
          <Button size="small" look="secondary" onClick={() => toast('Reminder set for tomorrow')}>Remind me tomorrow</Button>
        </>
      }
    >
      They are due in Bandar Seri Begawan on Tuesday.
    </Alert>
  )
}

export function Closable() {
  const [open, setOpen] = useState(true)
  if (!open) return <Button look="secondary" onClick={() => setOpen(true)}>Bring it back</Button>
  return <Alert live title="Planned firings can be cancelled" onClose={() => setOpen(false)}>Press one with a dashed outline in the schedule to see how.</Alert>
}

export function Banner() {
  return (
    <div className="overflow-hidden rounded-lg ring-1 ring-line">
      <Alert banner title="The workshop is closed from 25 to 27 December" />
      <div className="grid h-24 place-items-center text-ink-3">Page content</div>
    </div>
  )
}
