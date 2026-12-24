import { BellIcon, InfoIcon, PrinterIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Tile } from '@/demo/tiles'
import { Breadcrumb, Divider, Empty, Kbd, Pagination, Spinner } from '@/ui/bits'
import { Button } from '@/ui/button'
import { Popover, PopoverClose } from '@/ui/popover'
import { toast } from '@/ui/toast'
import { Tooltip } from '@/ui/tooltip'
import type { Page } from '../types'

export const page: Page = {
  when: 'A tooltip names an icon and holds nothing people must read, since touch screens may never show it. A popover can hold text and buttons. Use an empty state wherever a list can run out.',
  examples: [
    { show: 'Tooltips', title: 'Tooltip', note: 'Point at a button, or tab to it.' },
    { show: 'Popovers', title: 'Popover' },
    { show: 'Crumbs', title: 'Breadcrumb' },
    { show: 'PageNumbers', title: 'Pagination' },
    { show: 'Spinners', title: 'Spinner', note: 'For short waits. If you know the shape of what is coming, use placeholders.' },
    { show: 'Dividers', title: 'Divider' },
    { show: 'Keys', title: 'Keyboard keys' },
    { show: 'NothingYet', title: 'Empty state', note: 'Say what will be here, and how to start.' },
  ],
}

export function Tooltips() {
  return (
    <div className="flex gap-2">
      <Tooltip text="Print"><Button look="secondary" icon aria-label="Print"><PrinterIcon /></Button></Tooltip>
      <Tooltip text="Alerts" side="bottom"><Button look="secondary" icon aria-label="Alerts"><BellIcon /></Button></Tooltip>
      <Tooltip text="Delete" side="inline-end"><Button look="secondary" icon aria-label="Delete"><TrashIcon /></Button></Tooltip>
    </div>
  )
}

export function Popovers() {
  return (
    <Popover title="Why is this late?" trigger={<Button look="secondary"><InfoIcon aria-hidden /> Why is this late?</Button>}>
      <p>Kiln 3 stopped for a repair on Monday, so everything behind it moved by a day.</p>
      <PopoverClose render={<Button size="small" className="mt-3">Got it</Button>} />
    </Popover>
  )
}

export function Crumbs() {
  return <Breadcrumb items={[{ label: 'Dashboard', to: '/' }, { label: 'Orders', to: '/orders' }, { label: 'Order 48209' }]} />
}

export function PageNumbers() {
  const [page, setPage] = useState(4)
  return <Pagination page={page} pages={12} onChange={setPage} />
}

export function Spinners() {
  return (
    <div className="flex items-center gap-6">
      <Spinner label="Loading" size={16} />
      <Spinner label="Loading" />
      <Spinner label="Loading" size={32} />
    </div>
  )
}

export function Dividers() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <p>Pay by card</p>
      <Divider>or</Divider>
      <p>Pay by bank transfer</p>
      <Divider />
      <p className="text-ink-2">Both arrive the same day.</p>
    </div>
  )
}

export function Keys() {
  return <p className="flex items-center gap-1.5">Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> to search</p>
}

export function NothingYet() {
  return (
    <Empty art={<Tile id="plain" size={56} className="rounded-lg ring-1 ring-line" />} title="No samples sent yet" action={<Button onClick={() => toast('Pick up to three tiles')}>Send a sample</Button>}>
      When someone asks for a sample, it shows up here.
    </Empty>
  )
}
