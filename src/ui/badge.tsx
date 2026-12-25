import { XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

const dots = { plain: 'bg-edge', good: 'bg-good', warn: 'bg-warn', bad: 'bg-bad' }

type Props = {
  children: ReactNode
  /** Colours the dot, and turns the text red for `bad`. */
  tone?: keyof typeof dots
  dot?: boolean
  icon?: ReactNode
  outline?: boolean
  /** Adds a remove button. Needs `name`, so it can be read out. */
  onRemove?: () => void
  name?: string
}

export function Badge({ children, tone = 'plain', dot, icon, outline, onRemove, name }: Props) {
  return (
    <span
      className={cx(
        'inline-flex h-6 items-center gap-1.5 rounded-md px-2 text-[0.8125rem] whitespace-nowrap',
        outline ? 'ring-1 ring-inset ring-edge/60' : tone === 'bad' ? 'bg-bad-fill' : cx('bg-fill', tone === 'good' && 'soft:bg-good-fill', tone === 'warn' && 'soft:bg-warn-fill'),
        tone === 'bad' && 'text-bad',
      )}
    >
      {dot && <i aria-hidden className={cx('size-2 rounded-full', dots[tone])} />}
      {icon}
      {children}
      {onRemove && (
        <button type="button" aria-label={tr('Remove {name}', { name: name ?? (typeof children === 'string' ? children : '') })} onClick={onRemove} className="-me-1 grid size-5 place-items-center rounded text-ink-2 hover:bg-fill-strong hover:text-ink">
          <XIcon size={12} weight="bold" aria-hidden />
        </button>
      )}
    </span>
  )
}

/** A number on its own, such as unread messages. */
export function Count({ value, max = 99, label }: { value: number; max?: number; label: string }) {
  return (
    <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-act px-1.5 text-xs font-[600] text-on-act">
      <span aria-hidden>{value > max ? `${max}+` : value}</span>
      <span className="sr-only">{value} {label}</span>
    </span>
  )
}
