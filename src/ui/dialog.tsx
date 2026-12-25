import { Dialog as Base } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import type { ReactElement, ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'

const sizes = { small: 'sm:max-w-md', medium: 'sm:max-w-xl', large: 'sm:max-w-3xl', wide: 'sm:max-w-5xl', full: 'h-full sm:max-w-none' }

type Props = {
  title: string
  intro?: string
  children?: ReactNode
  /** Buttons, main action last. */
  actions?: ReactNode
  trigger?: ReactElement
  size?: keyof typeof sizes
  /** For text longer than the screen. Lets the keyboard scroll it. */
  long?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export const DialogClose = Base.Close

export function Dialog({ title, intro, children, actions, trigger, size = 'small', long, open, onOpenChange }: Props) {
  return (
    <Base.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        <Base.Backdrop className="fixed inset-0 z-40 bg-black/35 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/60" />
        <Base.Viewport className="fixed inset-0 z-40 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-end sm:place-items-center sm:p-6">
          <Base.Popup className={cx('relative flex max-h-full w-full flex-col rounded-t-2xl bg-pop shadow-pop outline-none transition-[opacity,translate] duration-200 data-ending-style:translate-y-3 data-ending-style:opacity-0 data-starting-style:translate-y-3 data-starting-style:opacity-0 sm:rounded-2xl', sizes[size])}>
            <div className="p-5 pe-14 pb-4 sm:p-6 sm:pe-16 sm:pb-4">
              <Base.Title className="text-lg font-[560]">{title}</Base.Title>
              {intro && <Base.Description className="mt-1 text-ink-2">{intro}</Base.Description>}
            </div>
            {/* Only this part scrolls, so the title and buttons stay in view. */}
            {children && <div {...(long && { tabIndex: 0, role: 'region', 'aria-label': title })} className={cx('min-h-0 flex-1 overflow-y-auto px-5 py-1 -outline-offset-2 sm:px-6', !actions && 'pb-6')}>{children}</div>}
            <div className={cx('flex flex-col-reverse gap-2 px-5 pt-4 pb-5 sm:flex-row sm:justify-end sm:px-6 sm:pb-6', !actions && 'pb-0! empty:hidden')}>{actions}</div>
            {/* Last, so a form's first field gets the focus when it opens. */}
            <Base.Close render={<Button look="quiet" size="small" icon aria-label={tr('Close')} className="absolute end-3.5 top-4 sm:end-4.5 sm:top-5" />}>
              <XIcon />
            </Base.Close>
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  )
}
