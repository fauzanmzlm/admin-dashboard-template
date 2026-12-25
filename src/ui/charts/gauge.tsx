import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

type Props = { label: string; value: number; min?: number; max: number; format?: (n: number) => string; note?: string; /** Where the safe part ends. Past it, the ring turns red. */ limit?: number }

/** One value on a fixed scale. The mark shows the limit. */
export function Gauge({ label, value, min = 0, max, format = String, note, limit }: Props) {
  const share = (n: number) => Math.min(1, Math.max(0, (n - min) / (max - min)))
  const over = limit !== undefined && value > limit
  const angle = Math.PI * (1 - share(limit ?? 0))
  const at = (r: number) => `${50 + r * Math.cos(angle)} ${50 - r * Math.sin(angle)}`
  return (
    <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={min} aria-valuemax={max} aria-valuetext={`${format(value)}${over ? tr(', over the limit') : ''}`} className="w-52 text-center">
      <svg viewBox="0 0 100 54" aria-hidden fill="none" strokeWidth="9" className="w-full rtl:-scale-x-100">
        <path d="M7 50a43 43 0 0 1 86 0" stroke="var(--fill-strong)" pathLength="100" />
        <path d="M7 50a43 43 0 0 1 86 0" stroke={over ? 'var(--bad)' : 'var(--chart-1)'} pathLength="100" strokeDasharray={`${share(value) * 100} 200`} className="transition-[stroke-dasharray] duration-300" />
        {limit !== undefined && <path d={`M${at(36)}L${at(50)}`} stroke="var(--ink)" strokeWidth="1.5" />}
      </svg>
      <p className="-mt-9 text-2xl font-[520] tracking-tight">{format(value)}</p>
      <p className="mt-2 font-[560]">{label}</p>
      {note && <p className={cx('text-[0.8125rem]', over ? 'text-bad' : 'text-ink-2')}>{note}</p>}
    </div>
  )
}
