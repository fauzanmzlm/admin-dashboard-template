import { XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { count as number } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from './button'

/** Rises at the bottom of the screen while something is ticked, and says what can be done with it. */
export function TickBar({ count, onClear, children, inside }: { count: number; onClear: () => void; children: ReactNode; /** Stays in the nearest box, not the window. */ inside?: boolean }) {
  const on = count > 0
  return (
    <>
      <span role="status" className="sr-only">{on ? tr('{count} selected', { count: number(count) }) : ''}</span>
      <div inert={!on} data-foot={on && !inside ? '' : undefined} role="group" aria-label={tr('Actions for ticked items')} className={cx('pointer-events-none inset-x-3 bottom-4 z-20 flex justify-center transition-[translate,opacity] duration-200 ease-out', inside ? 'absolute' : 'fixed', !on && 'translate-y-4 opacity-0')}>
        <div className={cx('flex max-w-full items-center gap-2 overflow-x-auto rounded-xl bg-pop p-2 ps-4 shadow-pop', on && 'pointer-events-auto')}>
          <span aria-hidden className="me-2 font-[560] whitespace-nowrap">{tr('{count} selected', { count: number(count) })}</span>
          {children}
          <Button look="quiet" icon aria-label={tr('Clear the selection')} onClick={onClear}><XIcon aria-hidden /></Button>
        </div>
      </div>
    </>
  )
}
