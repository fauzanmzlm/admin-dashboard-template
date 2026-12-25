import { ArrowDownIcon, ArrowUpIcon, CheckCircleIcon, WarningCircleIcon, WarningIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { locale, tr } from '@/lib/i18n'
import { bins, type KeyPart, type Look, type Mark } from '@/lib/paint'

const marks: Record<Mark, ReactNode> = {
  good: <CheckCircleIcon weight="bold" className="text-good" />,
  warn: <WarningIcon weight="bold" className="text-warn" />,
  bad: <WarningCircleIcon weight="bold" className="text-bad" />,
  up: <ArrowUpIcon weight="bold" />,
  down: <ArrowDownIcon weight="bold" />,
}
const MarkIcon = ({ mark }: { mark: Mark }) => <span aria-hidden className="shrink-0 [&>svg]:size-3.5">{marks[mark]}</span>
const percent = (n: number) => Math.abs(n).toLocaleString(locale, { style: 'percent', maximumFractionDigits: Math.abs(n) < 0.1 ? 1 : 0 })

/** Puts a cell's icon, bar or change around what it holds. The table colours the cell itself. */
export function Painted({ look, end, children }: { look: Look; end?: boolean; children: ReactNode }) {
  const { mark, says, bar, moved } = look
  return (
    <span className="relative block">
      {bar && <i aria-hidden className={cx('absolute -inset-y-1 rounded-[3px]', bar.loss ? 'bg-[color-mix(in_oklab,var(--chart-4)_34%,var(--panel))]' : 'bg-[color-mix(in_oklab,var(--chart-1)_26%,var(--panel))]')} style={{ insetInlineStart: `${bar.at * 100}%`, width: `max(${bar.size * 100}%, 2px)` }} />}
      <span className={cx('relative flex min-w-0 items-center gap-1.5', end && 'justify-end')}>
        {mark && <MarkIcon mark={mark} />}
        <span className="min-w-0 truncate">{children}</span>
        {says && <span className="sr-only">, {says}</span>}
      </span>
      {moved && (
        <span className={cx('flex items-center gap-1 text-[0.8125rem] text-ink-2', end && 'justify-end')}>
          {Math.round(moved.by * 1000) !== 0 && <MarkIcon mark={moved.by > 0 ? 'up' : 'down'} />}
          {Math.round(moved.by * 1000) === 0 ? tr('No change') : moved.by > 0 ? tr('Up {n}', { n: percent(moved.by) }) : tr('Down {n}', { n: percent(moved.by) })}
        </span>
      )}
    </span>
  )
}

/** A tiny chart of how a column's numbers are spread, lowest first. */
export function Spread({ values, end }: { values: number[]; end?: boolean }) {
  const all = bins(values)
  const most = Math.max(...all, 1)
  return <span aria-hidden className={cx('mt-1.5 flex h-5 w-20 max-w-full items-end gap-px', end && 'ms-auto')}>{all.map((n, i) => <i key={i} className="flex-1 rounded-t-[1px] bg-edge" style={{ height: n ? `${Math.max(12, (n / most) * 100)}%` : 1 }} />)}</span>
}

/** Says what the colours in a table mean. */
export function PaintKey({ parts }: { parts: { of?: string; key: KeyPart[] }[] }) {
  return (
    <ul aria-label={tr('What the colours mean')} className="flex flex-wrap gap-x-6 gap-y-2 pt-3 text-[0.8125rem] text-ink-2">
      {parts.map(({ of, key }, i) => (
        <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {of && <span>{of}:</span>}
          {key.map((k) => ('scale' in k ? (
            <span key={k.from} className="flex items-center gap-2 tabular-nums">{k.from}<span aria-hidden className="flex gap-0.5">{k.scale.map((s, n) => <i key={n} className="size-3.5 rounded-[3px] ring-1 ring-line ring-inset" style={{ background: s }} />)}</span><span className="sr-only">{tr('to')}</span>{k.to}</span>
          ) : (
            <span key={k.name} className="flex items-center gap-1.5"><span className="grid size-5 place-items-center rounded text-ink" style={{ background: k.ground }}>{k.mark && <MarkIcon mark={k.mark} />}</span>{k.name}</span>
          )))}
        </li>
      ))}
    </ul>
  )
}
