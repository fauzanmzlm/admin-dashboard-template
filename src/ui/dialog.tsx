import { Dialog as Base } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import type { ReactElement, ReactNode } from 'react'
import { Button } from './button'

type Props = {
  title: string
  intro?: string
  children?: ReactNode
  /** Buttons, main action last. */
  actions?: ReactNode
  trigger?: ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export const DialogClose = Base.Close

export function Dialog({ title, intro, children, actions, trigger, open, onOpenChange }: Props) {
  return (
    <Base.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        <Base.Backdrop className="fixed inset-0 z-40 bg-black/35 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/60" />
        <Base.Viewport className="fixed inset-0 z-40 grid place-items-end sm:place-items-center sm:p-6">
          <Base.Popup className="max-h-full w-full overflow-y-auto rounded-t-2xl bg-pop p-5 shadow-pop outline-none transition-[opacity,translate] duration-200 data-ending-style:translate-y-3 data-ending-style:opacity-0 data-starting-style:translate-y-3 data-starting-style:opacity-0 sm:max-w-md sm:rounded-2xl sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <Base.Title className="text-lg font-[560]">{title}</Base.Title>
                {intro && <Base.Description className="mt-1 text-ink-2">{intro}</Base.Description>}
              </div>
              <Base.Close render={<Button look="quiet" size="small" icon aria-label="Close" className="-me-1.5 -mt-1" />}>
                <XIcon />
              </Base.Close>
            </div>
            {children && <div className="mt-5">{children}</div>}
            {actions && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{actions}</div>}
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  )
}
