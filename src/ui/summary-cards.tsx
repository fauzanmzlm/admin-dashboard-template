import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from '@/lib/cx'
import { deeps, softs } from '@/lib/pastels'

export type Summary = {
  name: string
  value: string
  /** One short line under the number, such as what changed. */
  note?: ReactNode
  icon?: ReactNode
  /** Where the card leads. */
  to?: string
}

/** The few numbers that sum up a page. Pastel in the soft mood, light grey in the quiet one. */
export function SummaryCards({ label, items, className }: { label: string; items: Summary[]; className?: string }) {
  return (
    <ul aria-label={label} className={cx('grid grid-cols-[repeat(auto-fit,minmax(min(100%,10.5rem),1fr))] gap-3 sm:gap-4', className)}>
      {items.map(({ name, value, note, icon, to }, i) => {
        const inside = (
          <>
            <span className={cx('flex items-center gap-2 text-ink-2', deeps[i % 4])}>{icon && <span aria-hidden className="shrink-0 [&>svg]:size-4.5">{icon}</span>}<span className="font-[560]">{name}</span></span>
            <span className="mt-1.5 block text-[1.375rem] leading-tight font-[560] tracking-tight [overflow-wrap:anywhere]"><bdi>{value}</bdi></span>
            {note && <span className="mt-1 block text-[0.8125rem] text-ink-2">{typeof note === 'string' ? <bdi>{note}</bdi> : note}</span>}
          </>
        )
        const look = cx('block h-full rounded-xl bg-fill p-4 sm:px-5', softs[i % 4])
        return <li key={name}>{to ? <Link to={to} className={cx(look, 'transition-shadow duration-150 hover:shadow-[inset_0_0_0_1.5px_var(--edge)]')}>{inside}</Link> : <div className={look}>{inside}</div>}</li>
      })}
    </ul>
  )
}
