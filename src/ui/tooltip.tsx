import { Tooltip as Base } from '@base-ui/react/tooltip'
import type { ReactElement } from 'react'

export const TooltipProvider = Base.Provider

/** Adds a short name to an icon. The trigger still needs its own aria-label. */
export function Tooltip({ text, side = 'top', children }: { text: string; side?: 'top' | 'bottom' | 'inline-end' | 'inline-start'; children: ReactElement }) {
  return (
    <Base.Root>
      <Base.Trigger render={children} />
      <Base.Portal>
        <Base.Positioner side={side} sideOffset={8} className="z-50">
          <Base.Popup className="pop-motion rounded-md bg-act px-2 py-1 text-[0.8125rem] text-on-act">{text}</Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
