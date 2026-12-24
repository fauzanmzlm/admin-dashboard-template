import { ArchiveIcon, FileTextIcon, PlusIcon, ReceiptIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { orders } from '@/demo/data'
import { Button } from '@/ui/button'
import { type Command, CommandPalette } from '@/ui/command'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it as the fast way around a large app. Everything in it must also be reachable from the menu, because many people will never open it.',
  examples: [{ show: 'Find', title: 'Orders and actions', note: 'The one for this template is in the top bar. Press Ctrl K, or Cmd K on a Mac.' }],
  options: [
    ['commands', 'What people can find: a name, a group and what to run. Add words for other names people may type.'],
    ['open, onOpenChange', 'Opens and closes it.'],
    ['placeholder', 'Hints at what can be found.', 'Search for a page or an action'],
  ],
}

export function Find() {
  const [open, setOpen] = useState(false)
  const commands: Command[] = [
    { label: 'New order', group: 'Actions', icon: <PlusIcon aria-hidden />, hint: 'N', run: () => toast('New order started') },
    { label: 'Print the price list', group: 'Actions', words: 'pdf catalogue', icon: <FileTextIcon aria-hidden />, run: () => toast('Price list sent to the printer') },
    { label: 'Archive old orders', group: 'Actions', icon: <ArchiveIcon aria-hidden />, run: () => toast('Old orders archived') },
    ...orders.slice(0, 8).map((o) => ({ label: o.customer, group: 'Orders', words: o.id, hint: o.id, icon: <ReceiptIcon aria-hidden />, run: () => toast(`Opened order ${o.id}`) })),
  ]
  return (
    <>
      <Button look="secondary" onClick={() => setOpen(true)}>Find an order</Button>
      <CommandPalette label="Find an order" placeholder="Customer, number or action" open={open} onOpenChange={setOpen} commands={commands} />
    </>
  )
}
