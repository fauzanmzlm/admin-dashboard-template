import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon, XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { Button } from './button'

const tones = {
  info: [InfoIcon, 'text-ink-2'],
  good: [CheckCircleIcon, 'text-good'],
  warn: [WarningIcon, 'text-warn'],
  bad: [WarningCircleIcon, 'text-bad'],
} as const

type Props = {
  title: string
  children?: ReactNode
  tone?: keyof typeof tones
  /** Buttons under the text. */
  actions?: ReactNode
  /** Adds a close button. */
  onClose?: () => void
  /** Runs edge to edge, for the top of a page or panel. */
  banner?: boolean
  /** Read out as soon as it appears. Set it for alerts that show up after an action. */
  live?: boolean
}

export function Alert({ title, children, tone = 'info', actions, onClose, banner, live }: Props) {
  const [Mark, colour] = tones[tone]
  return (
    <div
      role={live ? 'alert' : undefined}
      className={cx('flex w-full items-start gap-3 p-4', banner ? 'border-y border-line' : 'rounded-xl', tone === 'bad' ? 'bg-bad-fill' : banner ? 'bg-side' : 'bg-panel ring-1 ring-line')}
    >
      <Mark size={20} weight="fill" aria-hidden className={cx('shrink-0', colour)} />
      <div className="min-w-0 flex-1">
        <p className="font-[560]">{title}</p>
        {children && <div className="mt-0.5 text-ink-2">{children}</div>}
        {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
      </div>
      {onClose && (
        <Button look="quiet" size="small" icon aria-label={`Dismiss: ${title}`} onClick={onClose} className="-my-1.5 -me-1.5">
          <XIcon />
        </Button>
      )}
    </div>
  )
}
