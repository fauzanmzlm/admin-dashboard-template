import { Progress as Base } from '@base-ui/react/progress'
import { CheckIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

type Props = {
  label: string
  /** 0 to 100. Leave it out when nobody knows how long it will take. */
  value?: number
  /** Replaces the percentage, such as "3 of 8 pallets". */
  detail?: string
  hideLabel?: boolean
  size?: 'thin' | 'thick'
  /** A theme colour, such as var(--chart-4). */
  colour?: string
}

export function Progress({ label, value, detail, hideLabel, size = 'thin', colour }: Props) {
  return (
    <Base.Root value={value ?? null} getAriaValueText={detail ? () => detail : undefined} className="grid w-full grid-cols-[1fr_auto] gap-x-4 gap-y-2">
      <Base.Label className={hideLabel ? 'sr-only' : 'font-[560]'}>{label}</Base.Label>
      {!hideLabel && <span className="text-ink-2" aria-hidden>{detail ?? (value === undefined ? '' : `${Math.round(value)}%`)}</span>}
      <Base.Track className={cx('col-span-2 overflow-hidden rounded-full bg-fill-strong', size === 'thin' ? 'h-1.5' : 'h-3')}>
        <Base.Indicator
          style={{ background: colour }}
          className="h-full rounded-full bg-act transition-[width] duration-300 ease-out data-indeterminate:w-2/5 data-indeterminate:animate-[slide_1.4s_ease-in-out_infinite]"
        />
      </Base.Track>
    </Base.Root>
  )
}

export function Ring({ label, value, size = 88, colour = 'var(--act)' }: { label: string; value: number; size?: number; colour?: string }) {
  return (
    <Base.Root value={value} aria-label={label} className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" aria-hidden fill="none" strokeWidth="3.5">
        <circle cx="18" cy="18" r="16" stroke="var(--fill-strong)" />
        <circle cx="18" cy="18" r="16" stroke={colour} pathLength="100" strokeDasharray={`${value} 100`} strokeLinecap={value ? 'round' : 'butt'} className="transition-[stroke-dasharray] duration-300" />
      </svg>
      <span className="font-[600]" aria-hidden>{value}%</span>
    </Base.Root>
  )
}

/** Where someone is in a short, ordered job. `at` counts from 0. */
export function Steps({ label, steps, at }: { label: string; steps: string[]; at: number }) {
  return (
    <ol aria-label={label} className="flex w-full">
      {steps.map((step, i) => {
        const done = i < at
        return (
          <li key={step} aria-current={i === at ? 'step' : undefined} className="relative flex min-w-0 flex-1 flex-col items-center gap-2 px-1 text-center">
            {i > 0 && <i aria-hidden className={cx('absolute end-[calc(50%+1.125rem)] top-3.5 h-px w-[calc(100%-2.25rem)]', i <= at ? 'bg-act' : 'bg-edge/50')} />}
            <span aria-hidden className={cx('grid size-7 place-items-center rounded-full text-[0.8125rem] font-[600]', done ? 'bg-act text-on-act' : i === at ? 'ring-2 ring-inset ring-act' : 'bg-fill text-ink-2')}>
              {done ? <CheckIcon size={14} weight="bold" /> : i + 1}
            </span>
            <span className={cx('text-[0.8125rem]', i === at ? 'font-[560]' : 'text-ink-2')}>{step}{done && <span className="sr-only">{tr(', done')}</span>}</span>
          </li>
        )
      })}
    </ol>
  )
}

/** The same steps going down, with room for a sentence or a form under each. */
export function StepsDown({ label, steps, at }: { label: string; steps: { name: string; words?: string; children?: ReactNode }[]; at: number }) {
  return (
    <ol aria-label={label} className="w-full">
      {steps.map((step, i) => (
        <li key={step.name} aria-current={i === at ? 'step' : undefined} className="relative flex gap-4 pb-7 last:pb-0">
          {i < steps.length - 1 && <i aria-hidden className={cx('absolute start-3.5 top-8 bottom-1 w-px', i < at ? 'bg-act' : 'bg-edge/50')} />}
          <span aria-hidden className={cx('grid size-7 shrink-0 place-items-center rounded-full text-[0.8125rem] font-[600]', i < at ? 'bg-act text-on-act' : i === at ? 'ring-2 ring-act ring-inset' : 'bg-fill text-ink-2')}>{i < at ? <CheckIcon size={14} weight="bold" /> : i + 1}</span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className={i === at ? 'font-[560]' : i > at ? 'text-ink-2' : undefined}>{step.name}{i < at && <span className="sr-only">{tr(', done')}</span>}</p>
            {step.words && <p className="text-ink-2">{step.words}</p>}
            {i === at && step.children && <div className="mt-3">{step.children}</div>}
          </div>
        </li>
      ))}
    </ol>
  )
}
