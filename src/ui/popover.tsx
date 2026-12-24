import { Popover as Base } from '@base-ui/react/popover'
import type { ReactElement, ReactNode } from 'react'

export const PopoverClose = Base.Close

/** A plain box beside its button, for pickers. Put anything in it. */
export function PopBox({ label, trigger, open, onOpenChange, align = 'start', children }: { label: string; trigger: ReactElement; open: boolean; onOpenChange: (open: boolean) => void; align?: 'start' | 'end'; children: ReactNode }) {
  return (
    <Base.Root open={open} onOpenChange={onOpenChange}>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner sideOffset={8} align={align} className="z-50">
          <Base.Popup aria-label={label} initialFocus={false} className="pop-motion max-w-[calc(100vw-1rem)] rounded-xl bg-pop p-4 shadow-pop outline-none">{children}</Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}

export function Popover({ title, trigger, children }: { title: string; trigger: ReactElement; children: ReactNode }) {
  return (
    <Base.Root>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner sideOffset={8} className="z-30">
          <Base.Popup className="pop-motion w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-pop p-4 shadow-pop outline-none">
            <Base.Title className="font-[560]">{title}</Base.Title>
            <div className="mt-1 text-ink-2">{children}</div>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
