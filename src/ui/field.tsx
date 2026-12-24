import { Field } from '@base-ui/react/field'
import { WarningCircleIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { cx } from '@/lib/cx'

type Props = Omit<ComponentProps<typeof Field.Control>, 'className'> & {
  label: string
  hint?: string
  error?: string
  /** Drawn inside the field, before and after the text. */
  before?: ReactNode
  after?: ReactNode
  hideLabel?: boolean
  className?: string
}

export function TextField({ label, hint, error, before, after, hideLabel, className, disabled, ...rest }: Props) {
  return (
    <Field.Root invalid={!!error} disabled={disabled} className={cx('grid grid-cols-[minmax(0,1fr)] gap-1.5', className)}>
      <Field.Label className={hideLabel ? 'sr-only' : 'font-[560]'}>{label}</Field.Label>
      <div
        className={cx(
          'flex h-10 items-center gap-2 rounded-lg bg-panel px-3 text-ink-3 ring-1 ring-inset ring-edge/70 focus-within:ring-2 focus-within:ring-ink',
          error && 'ring-bad focus-within:ring-bad',
          disabled && 'bg-fill opacity-60',
        )}
      >
        {before}
        <Field.Control className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" {...rest} />
        {after}
      </div>
      {hint && !error && <Field.Description className="text-[0.8125rem] text-ink-3">{hint}</Field.Description>}
      <Field.Error match={!!error} className="flex items-center gap-1.5 text-[0.8125rem] text-bad">
        <WarningCircleIcon weight="fill" aria-hidden />
        {error}
      </Field.Error>
    </Field.Root>
  )
}
