import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

type Props<T extends string> = {
  label: string
  options: { value: T; label: string; icon?: ReactNode }[]
  value: T
  onChange: (value: T) => void
  size?: 'small' | 'medium'
  /** Shows only the icons. The labels stay for screen readers. */
  icons?: boolean
  /** Takes the whole width, in equal parts. */
  wide?: boolean
  disabled?: boolean
}

/** Two to five ways to see the same thing, with one always on. */
export function Segments<T extends string>({ label, options, value, onChange, size = 'medium', icons, wide, disabled }: Props<T>) {
  return (
    <RadioGroup aria-label={label} value={value} onValueChange={(v) => onChange(v as T)} disabled={disabled} className={cx('inline-flex max-w-full rounded-[calc(var(--radius-lg)+2px)] bg-fill p-0.5', wide && 'w-full', disabled && 'opacity-45')}>
      {options.map((o) => (
        <Radio.Root
          key={o.value}
          value={o.value}
          aria-label={icons ? o.label : undefined}
          title={icons ? o.label : undefined}
          className={cx(
            'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg text-ink-2 hover:text-ink data-checked:bg-panel data-checked:font-[560] data-checked:text-ink data-checked:shadow-[0_1px_2px_rgb(0_0_0/0.14)] data-disabled:cursor-default dark:data-checked:bg-fill-strong [&_svg]:size-4.5',
            size === 'small' ? 'h-7' : 'h-8.5', icons ? 'aspect-square' : 'min-w-0 px-3', wide && 'flex-1',
          )}
        >
          {o.icon}
          {!icons && <span className="truncate">{o.label}</span>}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
