import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

/** Wrap placeholder shapes in this, so they pulse together and are announced once. */
export function Loading({ what, children, className }: { what: string; children: ReactNode; className?: string }) {
  return (
    <div role="status" className={cx('w-full animate-pulse', className)}>
      <span className="sr-only">{tr('Loading {what}', { what })}</span>
      {children}
    </div>
  )
}

/** One grey shape. Size it with a class name, to match what will replace it. */
export const Bone = ({ className }: { className?: string }) => <div className={cx('bg-fill-strong', !className?.includes('rounded') && 'rounded-md', className)} />

export function BoneText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="grid gap-2.5">
      {Array.from({ length: lines }, (_, i) => <Bone key={i} className={cx('h-3', i === lines - 1 ? 'w-3/5' : 'w-full')} />)}
    </div>
  )
}
