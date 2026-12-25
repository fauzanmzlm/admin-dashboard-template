import { Dialog as Base } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import type { ReactElement, ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'

const sides = {
  end: 'inset-y-0 end-0 w-96 max-w-[88vw] data-ending-style:translate-x-full data-starting-style:translate-x-full rtl:data-ending-style:-translate-x-full rtl:data-starting-style:-translate-x-full',
  start: 'inset-y-0 start-0 w-96 max-w-[88vw] data-ending-style:-translate-x-full data-starting-style:-translate-x-full rtl:data-ending-style:translate-x-full rtl:data-starting-style:translate-x-full',
  top: 'inset-x-0 top-0 max-h-[85dvh] data-ending-style:-translate-y-full data-starting-style:-translate-y-full',
  bottom: 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl data-ending-style:translate-y-full data-starting-style:translate-y-full',
}

type Props = {
  title: string
  intro?: string
  trigger?: ReactElement
  side?: keyof typeof sides
  children: ReactNode
  /** Stays in view at the bottom while the content scrolls. */
  actions?: ReactNode
  /** Leaves the page usable behind the panel. */
  beside?: boolean
  /** Twice as wide, for code or a form. Only for the start and end sides. */
  wide?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export const OffcanvasClose = Base.Close

export function Offcanvas({ title, intro, trigger, side = 'end', children, actions, beside, wide, open, onOpenChange }: Props) {
  return (
    <Base.Root open={open} onOpenChange={onOpenChange} modal={!beside} disablePointerDismissal={beside}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        {!beside && <Base.Backdrop className="fixed inset-0 z-40 bg-black/35 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/60" />}
        <Base.Popup className={cx('fixed z-40 flex flex-col bg-pop shadow-pop outline-none transition-transform duration-250 ease-[cubic-bezier(0.2,0.9,0.3,1)]', wide ? sides[side].replace('w-96', 'w-3xl') : sides[side])}>
          <div className="flex items-start gap-4 p-5 pb-3">
            <div className="flex-1">
              <Base.Title className="text-lg font-[560]">{title}</Base.Title>
              {intro && <Base.Description className="mt-0.5 text-ink-2">{intro}</Base.Description>}
            </div>
            <Base.Close render={<Button look="quiet" size="small" icon aria-label={tr('Close')} className="-me-1.5" />}>
              <XIcon />
            </Base.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
          {actions && <div className="flex justify-end gap-2 border-t border-line px-5 py-4">{actions}</div>}
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  )
}
