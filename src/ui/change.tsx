import { ArrowDownIcon, ArrowUpIcon } from '@phosphor-icons/react'
import { cx } from '@/lib/cx'
import { difference } from '@/lib/format'

type Props = { now: number; before: number; unit?: 'money' | 'percent'; than: string; good?: 'up' | 'down' }

/** Says how a number moved, in words. Colour appears only when the direction is good or bad news. */
export function Change({ now, before, unit, than, good }: Props) {
  const up = now > before
  const same = now === before
  const Arrow = up ? ArrowUpIcon : ArrowDownIcon
  return (
    <span className="inline-flex items-baseline gap-1 text-[0.8125rem] text-ink-2">
      {!same && <Arrow aria-hidden weight="bold" size={12} className={cx('shrink-0 translate-y-px', good && (good === (up ? 'up' : 'down') ? 'text-good' : 'text-bad'))} />}
      <span className="first-letter:uppercase">{difference(now, before, unit, than)}</span>
    </span>
  )
}
