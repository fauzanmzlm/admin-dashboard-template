import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

type Props = {
  /** Picture that touches the edges: on top, or at the side with `row`. */
  media?: ReactNode
  children: ReactNode
  /** Sits under a line at the bottom. */
  footer?: ReactNode
  row?: boolean
  className?: string
}

export function Card({ media, children, footer, row, className }: Props) {
  return (
    <article className={cx('relative flex min-w-0 overflow-hidden rounded-xl bg-panel ring-1 ring-line', row ? 'flex-row' : 'flex-col', className)}>
      {media && <div className={row ? 'w-28 shrink-0 sm:w-40' : 'shrink-0'}>{media}</div>}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1 p-4">{children}</div>
        {footer && <div className="border-t border-line px-4 py-3">{footer}</div>}
      </div>
    </article>
  )
}
