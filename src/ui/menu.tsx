import { Menu as Base } from '@base-ui/react/menu'
import { ContextMenu } from '@base-ui/react/context-menu'
import { CaretRightIcon, CheckIcon } from '@phosphor-icons/react'
import type { ReactElement, ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from '@/lib/cx'

export type MenuEntry =
  | 'line'
  | { heading: string }
  | {
      label: string
      icon?: ReactNode
      run?: () => void
      to?: string
      children?: MenuEntry[]
      danger?: boolean
      disabled?: boolean
      /** Quiet text at the end, such as the current choice. */
      after?: string
      checked?: boolean
    }

const row = 'flex h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 outline-none select-none data-highlighted:bg-fill data-popup-open:bg-fill data-disabled:opacity-45 [&>svg]:size-4 [&>svg]:shrink-0'
export const menuPopup = 'pop-motion max-h-(--available-height) min-w-48 overflow-y-auto rounded-xl bg-pop p-1 shadow-pop outline-none'

export function MenuEntries({ entries }: { entries: MenuEntry[] }) {
  return entries.map((entry, i) => {
    if (entry === 'line') return <Base.Separator key={i} className="mx-2.5 my-1 h-px bg-line" />
    if ('heading' in entry) return <div key={entry.heading} className="px-2.5 pt-2 pb-1 text-[0.8125rem] text-ink-3">{entry.heading}</div>
    const text = <span className="flex-1 pe-3">{entry.label}</span>
    if (entry.children)
      return (
        <Base.SubmenuRoot key={entry.label}>
          <Base.SubmenuTrigger className={row}>
            {entry.icon}
            {text}
            {entry.after && <span className="text-[0.8125rem] text-ink-2">{entry.after}</span>}
            <CaretRightIcon className="text-ink-3 rtl:-scale-x-100" aria-hidden />
          </Base.SubmenuTrigger>
          <Base.Portal>
            <Base.Positioner sideOffset={4} alignOffset={-4} className="z-50 outline-none">
              <Base.Popup className={menuPopup}>
                <MenuEntries entries={entry.children} />
              </Base.Popup>
            </Base.Positioner>
          </Base.Portal>
        </Base.SubmenuRoot>
      )
    if (entry.to)
      return (
        <Base.LinkItem key={entry.label} closeOnClick className={row} render={<Link to={entry.to} />}>
          {entry.icon}
          {text}
        </Base.LinkItem>
      )
    if (entry.checked !== undefined)
      return (
        <Base.CheckboxItem key={entry.label} checked={entry.checked} onCheckedChange={entry.run} closeOnClick className={row}>
          {entry.icon}
          {text}
          <Base.CheckboxItemIndicator>
            <CheckIcon weight="bold" aria-hidden />
          </Base.CheckboxItemIndicator>
        </Base.CheckboxItem>
      )
    return (
      <Base.Item key={entry.label} disabled={entry.disabled} onClick={entry.run} className={cx(row, entry.danger && 'text-bad')}>
        {entry.icon}
        {text}
      </Base.Item>
    )
  })
}

type Props = {
  trigger: ReactElement
  entries: MenuEntry[]
  side?: 'top' | 'bottom' | 'inline-end'
  align?: 'start' | 'end'
}

export function Menu({ trigger, entries, side = 'bottom', align = 'start' }: Props) {
  return (
    <Base.Root>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner side={side} align={align} sideOffset={6} className="z-50 outline-none">
          <Base.Popup className={menuPopup}>
            <MenuEntries entries={entries} />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}

/** The same entries on right click, or a long press on touch screens. Offer them another way too. */
export function RightClickMenu({ entries, children, className, onOpen }: { entries: MenuEntry[]; children: ReactNode; className?: string; onOpen?: () => void }) {
  return (
    <ContextMenu.Root onOpenChange={(open) => open && onOpen?.()}>
      <ContextMenu.Trigger className={className}>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Positioner className="z-50 outline-none">
          <ContextMenu.Popup className={menuPopup}>
            <MenuEntries entries={entries} />
          </ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}
