import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { type ReactNode, useId } from 'react'
import { cx } from '@/lib/cx'

type Option<T extends string> = { value: T; label: string; note?: string; art?: ReactNode; colour?: string; disabled?: boolean }
type Props<T extends string> = {
  label: string
  options: Option<T>[]
  /** Leave it out until someone chooses. */
  value?: T
  onChange: (value: T) => void
  /** Plain dots, rows with room for a picture and a note, small chips, or round colour swatches. */
  look?: 'dots' | 'rows' | 'chips' | 'swatches'
  error?: string
  hideLabel?: boolean
}

export function RadioPick<T extends string>({ label, options, value, onChange, look = 'rows', error, hideLabel }: Props<T>) {
  const chosen = options.find((o) => o.value === value)
  const id = useId()
  const lists = { dots: 'grid gap-2.5', rows: 'grid gap-2', chips: 'flex flex-wrap gap-2', swatches: 'flex flex-wrap gap-2' }
  return (
    <div>
      <p aria-hidden className={cx('mb-2 font-[560]', hideLabel && 'hidden')}>
        {label}
        {look === 'swatches' && chosen && <span className="font-[450] text-ink-2">, {chosen.label.toLowerCase()}</span>}
      </p>
      <RadioGroup aria-label={label} aria-invalid={error ? true : undefined} aria-describedby={error ? id : undefined} value={value ?? null} onValueChange={(v) => v && onChange(v as T)} className={lists[look]}>
        {options.map((o) => {
          if (look === 'swatches') return <Radio.Root key={o.value} value={o.value} disabled={o.disabled} aria-label={o.label} style={{ background: o.colour }} className="size-9 cursor-pointer rounded-full ring-1 ring-ink/15 ring-inset outline-offset-4 data-checked:shadow-[0_0_0_2px_var(--panel),0_0_0_4px_var(--act)] data-disabled:cursor-default data-disabled:opacity-40" />
          const words = (
            <span className="min-w-0 flex-1">
              <span className={cx('block', look !== 'dots' && 'font-[560]')}>{o.label}</span>
              {o.note && <span className="block text-ink-2">{o.note}</span>}
            </span>
          )
          if (look === 'dots')
            return (
              <label key={o.value} className={cx('flex min-h-6 gap-2.5', o.disabled && 'text-ink-3')}>
                <Radio.Root value={o.value} disabled={o.disabled} className={cx('mt-0.5 grid size-[1.125rem] shrink-0 place-items-center rounded-full bg-panel ring-1 ring-inset data-checked:bg-act data-checked:ring-act data-disabled:opacity-45', error ? 'ring-bad' : 'ring-edge')}>
                  <Radio.Indicator className="size-1.5 rounded-full bg-on-act" />
                </Radio.Root>
                {words}
              </label>
            )
          return (
            <Radio.Root
              key={o.value}
              value={o.value}
              disabled={o.disabled}
              className={cx(
                'cursor-pointer text-start ring-1 ring-inset data-checked:bg-fill data-checked:ring-2 data-checked:ring-act data-disabled:cursor-default data-disabled:opacity-45 not-data-disabled:hover:bg-side',
                error ? 'ring-bad' : 'ring-line',
                look === 'chips' ? 'flex h-(--medium) items-center rounded-lg px-3.5' : 'flex w-full items-center gap-3 rounded-xl px-3.5 py-3',
              )}
            >
              {o.art}
              {words}
            </Radio.Root>
          )
        })}
      </RadioGroup>
      {error && <p id={id} className="mt-2 text-[0.8125rem] text-bad">{error}</p>}
    </div>
  )
}
