import { Toast as Base } from '@base-ui/react/toast'
import { CheckCircleIcon, CircleNotchIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'

/** Where messages appear. Start is on the left, or on the right in languages that read that way. Phones only use the top or bottom. */
export const spots = ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end'] as const
export type Spot = (typeof spots)[number]

const manager = Base.createToastManager()
const nearby = Base.createToastManager()

type Options = {
  detail?: string
  undo?: () => void
  /** A button of your own, in place of Undo. */
  action?: { label: string; run: () => void }
  bad?: boolean
  /** Stays until someone closes it. */
  stay?: boolean
  /** A message with the same id takes the place of the one before. */
  id?: string
}

/** Call from anywhere: toast('Order packed', { undo: () => … }) */
export function toast(title: string, { detail, undo, action = undo && { label: tr('Undo'), run: undo }, bad, stay, id: same }: Options = {}) {
  const id = manager.add({
    id: same,
    timeout: stay ? 0 : undefined,
    title,
    description: detail,
    type: bad ? 'bad' : 'good',
    priority: bad ? 'high' : 'low',
    actionProps: action && {
      children: action.label,
      onClick: () => {
        action.run()
        manager.close(id)
      },
    },
  })
}

/** A word or two right beside what was pressed, such as "Copied". */
export function toastBeside(anchor: Element, title: string, side: 'top' | 'bottom' | 'inline-start' | 'inline-end' = 'top') {
  nearby.add({ id: 'beside', title, timeout: 1600, positionerProps: { anchor, side, sideOffset: 8 } })
}

/** One message that changes as the work goes on. */
export function toastWork<T>(work: Promise<T>, words: { busy: string; done: string | ((result: T) => string); failed: string }) {
  // The library names these three states loading, success and error.
  return manager.promise(work, {
    loading: { title: words.busy },
    success: (result) => ({ title: typeof words.done === 'function' ? words.done(result) : words.done }),
    error: { title: words.failed },
  })
}

function List({ top }: { top: boolean }) {
  const { toasts } = Base.useToastManager()
  return toasts.map((t) => (
    <Base.Root
      key={t.id}
      toast={t}
      data-message=""
      swipeDirection={[top ? 'up' : 'down', 'right', 'left']}
      className={cx(
        // --out points from the edge into the page, so the same rules stack messages up or down.
        'absolute inset-x-0 z-[calc(100-var(--toast-index))] h-(--toast-height) translate-x-(--toast-swipe-movement-x) translate-y-[calc(var(--toast-swipe-movement-y)+var(--out)*var(--toast-index)*0.625rem)] scale-[calc(1-var(--toast-index)*0.05)] rounded-xl bg-pop shadow-pop transition-[translate,scale,opacity] duration-300 ease-out data-ending-style:opacity-0 data-expanded:translate-y-[calc(var(--out)*(var(--toast-offset-y)+var(--toast-index)*0.5rem)+var(--toast-swipe-movement-y))] data-expanded:scale-100 data-limited:opacity-0 data-starting-style:opacity-0',
        top ? 'top-0 [--out:1] data-starting-style:-translate-y-full' : 'bottom-0 [--out:-1] data-starting-style:translate-y-full',
      )}
    >
      <Base.Content className="flex items-center gap-3 p-3 ps-4 transition-opacity data-behind:opacity-0 data-expanded:opacity-100">
        {t.type === 'bad' || t.type === 'error' ? (
          <WarningCircleIcon size={20} weight="fill" className="shrink-0 text-bad" data-mark="bad" aria-hidden />
        ) : t.type === 'loading' ? (
          <CircleNotchIcon size={20} className="shrink-0 animate-spin" aria-hidden />
        ) : (
          <CheckCircleIcon size={20} weight="fill" className="shrink-0 text-good" aria-hidden />
        )}
        <div className="min-w-0 flex-1">
          <Base.Title className="text-sm font-[560]" />
          <Base.Description className="text-[0.8125rem] text-ink-2" />
        </div>
        <Base.Action render={<Button look="secondary" size="small" />} />
        <Base.Close render={<Button look="quiet" size="small" icon aria-label={tr('Dismiss')} />}>
          <XIcon />
        </Base.Close>
      </Base.Content>
    </Base.Root>
  ))
}

function Beside() {
  const { toasts } = Base.useToastManager()
  return toasts.map((t) => (
    <Base.Positioner key={t.id} toast={t} className="z-50">
      <Base.Root toast={t} swipeDirection={[]} className="rounded-md bg-act px-2 py-1 text-[0.8125rem] text-on-act transition-[opacity,scale] duration-150 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
        <Base.Content><Base.Title render={<p />} /></Base.Content>
      </Base.Root>
    </Base.Positioner>
  ))
}

const sides = { start: 'sm:start-6 sm:end-auto', end: 'sm:start-auto sm:end-6', middle: 'sm:mx-auto' }

export function ToastProvider({ spot = 'bottom-end', children }: { spot?: Spot; children: ReactNode }) {
  const [edge, side = 'middle'] = spot.split('-') as ['top' | 'bottom', ('start' | 'end')?]
  const top = edge === 'top'
  return (
    <Base.Provider toastManager={manager}>
      {children}
      <Base.Portal>
        <Base.Viewport data-spot={spot} className={cx('fixed inset-x-4 z-50 sm:w-90', top ? 'top-18' : 'bottom-4 sm:bottom-6', sides[side])}>
          <List top={top} />
        </Base.Viewport>
      </Base.Portal>
      <Base.Provider toastManager={nearby}>
        <Base.Portal><Base.Viewport aria-label={tr('Notes beside buttons')}><Beside /></Base.Viewport></Base.Portal>
      </Base.Provider>
    </Base.Provider>
  )
}
