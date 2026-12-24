import { Toast as Base } from '@base-ui/react/toast'
import { CheckCircleIcon, CircleNotchIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from './button'

const manager = Base.createToastManager()

/** Call from anywhere: toast('Order packed', { undo: () => … }) */
export function toast(title: string, { detail, undo, bad }: { detail?: string; undo?: () => void; bad?: boolean } = {}) {
  const id = manager.add({
    title,
    description: detail,
    type: bad ? 'bad' : 'good',
    priority: bad ? 'high' : 'low',
    actionProps: undo && {
      children: 'Undo',
      onClick: () => {
        undo()
        manager.close(id)
      },
    },
  })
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

function List() {
  const { toasts } = Base.useToastManager()
  return toasts.map((t) => (
    <Base.Root
      key={t.id}
      toast={t}
      swipeDirection={['down', 'right', 'left']}
      className="absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))] h-(--toast-height) translate-x-(--toast-swipe-movement-x) translate-y-[calc(var(--toast-swipe-movement-y)-var(--toast-index)*0.625rem)] scale-[calc(1-var(--toast-index)*0.05)] rounded-xl bg-pop shadow-pop transition-[translate,scale,opacity] duration-300 ease-out data-ending-style:opacity-0 data-expanded:translate-y-[calc(var(--toast-offset-y)*-1-var(--toast-index)*0.5rem+var(--toast-swipe-movement-y))] data-expanded:scale-100 data-limited:opacity-0 data-starting-style:translate-y-full data-starting-style:opacity-0"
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
        <Base.Close render={<Button look="quiet" size="small" icon aria-label="Dismiss" />}>
          <XIcon />
        </Base.Close>
      </Base.Content>
    </Base.Root>
  ))
}

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <Base.Provider toastManager={manager}>
      {children}
      <Base.Portal>
        <Base.Viewport className="fixed inset-x-4 bottom-4 z-50 sm:start-auto sm:end-6 sm:bottom-6 sm:w-90">
          <List />
        </Base.Viewport>
      </Base.Portal>
    </Base.Provider>
  )
}
