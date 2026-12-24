import { orders } from '@/demo/data'
import { money } from '@/lib/format'
import { Panes } from '@/ui/panes'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when people work with two things side by side for a long time and know best how much room each needs. On a phone, show one at a time instead.',
  examples: [{ show: 'ListAndNote', title: 'Side by side', note: 'Drag the line, or focus it and use the arrow keys. Double-click puts it back.', wide: true }, { show: 'Three', title: 'Three areas', note: 'Put one inside another.', wide: true }],
  options: [['label', 'Names the line, such as “Resize the list”.'], ['start, min, max', 'The share of the first area, in percent.', '50, 20 and 80'], ['stacked', 'Puts one above the other.', 'side by side']],
}

export function ListAndNote() {
  return (
    <Panes label="Resize the list" start={42} className="h-64 w-full rounded-lg ring-1 ring-line">
      <ul className="p-2">{orders.slice(0, 5).map((o) => <li key={o.id} className="flex justify-between gap-3 rounded-lg px-3 py-2 first:bg-fill"><span className="truncate">{o.customer}</span><span className="text-ink-2">{o.id}</span></li>)}</ul>
      <div className="p-5"><p className="text-base font-[560]">{orders[0]?.customer}</p><p className="mt-1 text-ink-2">Order {orders[0]?.id}, {money(orders[0]?.total ?? 0)}</p><p className="mt-4">Please pack the arc tiles in pairs, so the installer can check the colour as they go.</p></div>
    </Panes>
  )
}

export function Three() {
  const box = (text: string) => <p className="grid h-full place-items-center p-3 text-center text-ink-2">{text}</p>
  return (
    <Panes label="Resize the drawings" start={30} className="h-72 w-full rounded-lg ring-1 ring-line">
      {box('Drawings')}
      <Panes label="Resize the plan" stacked start={65} className="h-full">{box('Floor plan')}{box('Notes')}</Panes>
    </Panes>
  )
}
