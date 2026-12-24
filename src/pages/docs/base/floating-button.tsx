import { FireIcon, PencilSimpleIcon, ReceiptIcon, UserPlusIcon } from '@phosphor-icons/react'
import { orders } from '@/demo/data'
import { Tile, tiles } from '@/demo/tiles'
import { QuickActions } from '@/ui/quick-actions'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use one on a long page with one clear main action, most of all on phones. On a wide screen, a normal button at the top is easier to find.',
  examples: [
    { show: 'Several', title: 'With a few actions', note: 'Scroll the list. The button stays where it is.' },
    { show: 'One', title: 'With one action' },
    { show: 'OtherIcon', title: 'Another icon', note: 'Only when everyone knows it, such as a pen for writing.' },
  ],
  keys: [[['Enter', 'Space'], 'Opens the menu, or runs the only action'], [['↓', '↑'], 'Moves through the menu'], [['Esc'], 'Closes the menu']],
  options: [
    ['label', 'Says what it does. The button shows only an icon.'],
    ['entries', 'The actions, written like the entries of a dropdown.', 'the button runs one action'],
    ['run', 'What it does without entries.'],
    ['inside', 'Keeps it in the corner of the nearest box.', 'in the corner of the window'],
  ],
}

function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full max-w-xs overflow-hidden rounded-2xl ring-1 ring-line">
      <ul tabIndex={0} aria-label="Orders" className="h-80 divide-y divide-line overflow-y-auto px-4 -outline-offset-2">
        {orders.slice(0, 14).map((o) => <li key={o.id} className="flex items-center gap-3 py-3"><Tile id={o.tile} size={32} className="rounded-md" /><div className="min-w-0"><p className="truncate font-[560]">{o.customer}</p><p className="text-[0.8125rem] text-ink-2">{tiles[o.tile].name}</p></div></li>)}
      </ul>
      {children}
    </div>
  )
}

export function Several() {
  return (
    <Phone>
      <QuickActions inside label="Add something" entries={[
        { label: 'New order', icon: <ReceiptIcon />, run: () => toast('New order started') },
        { label: 'Plan a firing', icon: <FireIcon />, run: () => toast('Choose a kiln') },
        { label: 'Add a customer', icon: <UserPlusIcon />, run: () => toast('New customer started') },
      ]} />
    </Phone>
  )
}

export function One() {
  return <Phone><QuickActions inside label="New order" run={() => toast('New order started')} /></Phone>
}

export function OtherIcon() {
  return <Phone><QuickActions inside label="Write a message" icon={<PencilSimpleIcon aria-hidden />} run={() => toast('New message started')} /></Phone>
}
