import { NumberField } from '@base-ui/react/number-field'
import { MinusIcon, PlusIcon } from '@phosphor-icons/react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { FieldFrame, fieldBox, type FieldLook } from './field'

type Props = FieldLook & {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  /** How much each press adds. */
  step?: number
  /** Written after the number, such as °C. */
  unit?: string
  hint?: string
  error?: string
  disabled?: boolean
  hideLabel?: boolean
  className?: string
}

/** A number with buttons to change it. People can also type, or use the arrow keys. */
export function Stepper({ label, value, onChange, min = 1, max = 99, step = 1, unit, ...frame }: Props) {
  const button = 'grid w-9 shrink-0 place-items-center rounded-md hover:bg-fill data-disabled:opacity-45'
  const by = step === 1 ? tr('One') : step
  return (
    <FieldFrame label={label} {...frame}>
      <NumberField.Root value={value} onValueChange={(v) => onChange(v ?? min)} min={min} max={max} step={step} disabled={frame.disabled} className="w-fit">
        <NumberField.Group className={cx('inline-flex h-(--field) items-stretch p-0.5', fieldBox(frame.error, frame.disabled, frame.good ? 'good' : undefined))}>
          <NumberField.Decrement aria-label={tr('{by} less, {label}', { by, label })} className={button}><MinusIcon aria-hidden /></NumberField.Decrement>
          <span className="flex items-center justify-center gap-1">
            <NumberField.Input className={cx('h-full bg-transparent font-[560] outline-none', unit ? 'text-end' : 'text-center')} style={{ width: `calc(${Math.max(3, String(max).length + 1)}ch + 0.5rem)` }} />
            {unit && <span className="pe-1.5 text-ink-2">{unit}</span>}
          </span>
          <NumberField.Increment aria-label={tr('{by} more, {label}', { by, label })} className={button}><PlusIcon aria-hidden /></NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
    </FieldFrame>
  )
}
