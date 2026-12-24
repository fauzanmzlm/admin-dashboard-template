import { ChatCircleIcon, PackageIcon, ReceiptIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { orders, type Status, statuses } from '@/demo/data'
import { money } from '@/lib/format'
import { Tabs } from '@/ui/tabs'
import { flag, type Page, pick } from '../types'

export const page: Page = {
  when: 'Use tabs for two to six views of the same thing, when people need one at a time. If they need to compare, show everything on one page. For steps in order, use steps.',
  bench: {
    controls: [pick('look', 'Look', ['line', 'fill']), flag('vertical', 'Down the side')],
    show: (v) => (
      <div className="w-full max-w-md">
        <Tabs
          key={String(v.vertical)}
          label="Order"
          look={v.look as 'line'}
          vertical={!!v.vertical}
          tabs={[{ value: 'items', label: 'Items', panel: '2,900 Rossio ring, on four pallets.' }, { value: 'delivery', label: 'Delivery', panel: 'Rua das Flores 212, Porto. Side entrance.' }, { value: 'payment', label: 'Payment', panel: '€18,560, paid this morning.' }]}
        />
      </div>
    ),
    code: (v) => `<Tabs\n  label="Order"${v.look === 'fill' ? '\n  look="fill"' : ''}${v.vertical ? '\n  vertical' : ''}\n  tabs={[\n    { value: 'items', label: 'Items', panel: <Items /> },\n    { value: 'delivery', label: 'Delivery', panel: <Delivery /> },\n    { value: 'payment', label: 'Payment', panel: <Payment /> },\n  ]}\n/>`,
  },
  examples: [
    { show: 'WithIcons', title: 'With icons' },
    { show: 'Filter', title: 'Filtering a list', note: 'Counts tell people what they will find before they press.' },
    { show: 'Many', title: 'More than fit', note: 'The row scrolls sideways, and arrow keys bring hidden tabs into view.' },
  ],
  states: [
    { name: 'Normal', show: <Tabs label="Order" tabs={[{ value: 'a', label: 'Items' }, { value: 'b', label: 'Notes' }]}>{null}</Tabs> },
    { name: 'Pointed at', like: 'pointed', show: <Tabs label="Order" tabs={[{ value: 'a', label: 'Items' }, { value: 'b', label: 'Notes' }]}>{null}</Tabs> },
    { name: 'Focused', like: 'focused', show: <Tabs label="Order" tabs={[{ value: 'a', label: 'Items' }, { value: 'b', label: 'Notes' }]}>{null}</Tabs> },
  ],
  keys: [[['Tab'], 'Moves to the open tab, then to what it shows'], [['←', '→'], 'Moves between the tabs'], [['Home', 'End'], 'The first or the last tab']],
  options: [
    ['label', 'What the tabs switch, for screen readers.'],
    ['tabs', 'Each has a value and label, and can have an icon, a count and a panel.'],
    ['look', 'line or fill.', 'line'],
    ['vertical', 'Stacks the tabs down the side.', 'a row'],
    ['value, onChange', 'Controls the open tab yourself.', 'it keeps track by itself'],
    ['children', 'One panel shared by every tab, for filters.'],
  ],
}

export function WithIcons() {
  return (
    <Tabs
      look="fill"
      label="Order 48209"
      tabs={[
        { value: 'items', label: 'Items', icon: <PackageIcon aria-hidden />, panel: 'Four pallets, ready on Tuesday.' },
        { value: 'bill', label: 'Invoice', icon: <ReceiptIcon aria-hidden />, panel: 'Sent on 21 December.' },
        { value: 'notes', label: 'Notes', icon: <ChatCircleIcon aria-hidden />, panel: 'Ring twice, the workshop is noisy.' },
      ]}
    />
  )
}

export function Filter() {
  const [status, setStatus] = useState<Status>('Packing')
  const matching = orders.filter((o) => o.status === status)
  return (
    <div className="w-full max-w-md">
      <Tabs
        label="Order status"
        value={status}
        onChange={(next) => setStatus(next as Status)}
        tabs={statuses.slice(0, 3).map((s) => ({ value: s, label: s, count: orders.filter((o) => o.status === s).length }))}
      >
        <ul className="divide-y divide-line">
          {matching.slice(0, 4).map((o) => (
            <li key={o.id} className="flex justify-between gap-4 py-2.5"><span>{o.customer}</span><span className="text-ink-2">{money(o.total)}</span></li>
          ))}
        </ul>
      </Tabs>
    </div>
  )
}

export function Many() {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  return (
    <div className="w-full max-w-sm">
      <Tabs label="Month" defaultValue="March" tabs={months.map((m) => ({ value: m, label: m, panel: `Orders placed in ${m}.` }))} />
    </div>
  )
}
