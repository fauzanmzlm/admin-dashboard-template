import { Popover as Base } from '@base-ui/react/popover'
import type { ReactElement, ReactNode } from 'react'

export const PopoverClose = Base.Close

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
