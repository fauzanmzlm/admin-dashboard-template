import { CheckCircleIcon, FireIcon, type Icon, PackageIcon, TrayIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import type { Status } from './data'

const marks: Record<Status, [Icon, string]> = {
  New: [TrayIcon, 'text-ink-3'],
  'In kiln': [FireIcon, 'text-chart-4'],
  Packing: [PackageIcon, 'text-ink-2'],
  Shipped: [CheckCircleIcon, 'text-good'],
  'Payment late': [WarningCircleIcon, 'text-bad'],
}

export function StatusMark({ status }: { status: Status }) {
  const [Mark, colour] = marks[status]
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap', status === 'Payment late' && 'text-bad')}>
      <Mark size={16} weight="fill" className={colour} aria-hidden />
      {tr(status)}
    </span>
  )
}
