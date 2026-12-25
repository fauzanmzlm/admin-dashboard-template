import { ArrowClockwiseIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'

export function Panel({ title, aside, children, className }: { title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cx('min-w-0 rounded-xl bg-panel p-4 ring-1 ring-line sm:p-5', className)}>
      <div className="mb-4 flex min-h-6 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function Failed({ what, retry }: { what: string; retry: () => void }) {
  return (
    <div role="alert" className="grid justify-items-center gap-3 py-10 text-center">
      <p className="max-w-xs text-ink-2">{tr('{what} didn\'t load. Check your connection, then try again.', { what })}</p>
      <Button look="secondary" size="small" onClick={retry}>
        <ArrowClockwiseIcon aria-hidden /> {tr('Try again')}
      </Button>
    </div>
  )
}

export function Waiting({ className, what }: { className: string; what: string }) {
  return (
    <div role="status" className={cx('animate-pulse rounded-lg bg-fill', className)}>
      <span className="sr-only">{tr('Loading {what}', { what })}</span>
    </div>
  )
}
