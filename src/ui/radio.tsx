import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

type Option<T extends string> = { value: T; label: string; note?: string; art?: ReactNode; colour?: string }
type Props<T extends string> = {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  /** Rows with room for a picture and a note, small chips, or round colour swatches. */
  look?: 'rows' | 'chips' | 'swatches'
  hideLabel?: boolean
}

export function RadioPick<T extends string>({ label, options, value, onChange, look = 'rows', hideLabel }: Props<T>) {
  const chosen = options.find((o) => o.value === value)
  return (
    <div>
      <p aria-hidden className={cx('mb-2 font-[560]', hideLabel && 'hidden')}>
        {label}
        {look === 'swatches' && <span className="font-[450] text-ink-2">, {chosen?.label.toLowerCase()}</span>}
      </p>
      <RadioGroup aria-label={label} value={value} onValueChange={(v) => onChange(v as T)} className={look === 'rows' ? 'grid gap-2' : 'flex flex-wrap gap-2'}>
        {options.map((o) =>
          look === 'swatches' ? (
            <Radio.Root key={o.value} value={o.value} aria-label={o.label} style={{ background: o.colour }} className="size-9 cursor-pointer rounded-full ring-1 ring-ink/15 ring-inset outline-offset-4 data-checked:shadow-[0_0_0_2px_var(--panel),0_0_0_4px_var(--act)]" />
          ) : (
            <Radio.Root
              key={o.value}
              value={o.value}
              className={cx(
                'cursor-pointer rounded-lg text-start ring-1 ring-line ring-inset hover:bg-side data-checked:bg-fill data-checked:ring-2 data-checked:ring-act',
                look === 'chips' ? 'flex h-9 items-center px-3.5' : 'flex w-full items-center gap-3 rounded-xl px-3.5 py-3',
              )}
            >
              {o.art}
              <span className="min-w-0 flex-1">
                <span className="block font-[560]">{o.label}</span>
                {o.note && <span className="block text-ink-2">{o.note}</span>}
              </span>
            </Radio.Root>
          ),
        )}
      </RadioGroup>
    </div>
  )
}
