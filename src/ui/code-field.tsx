import { OTPField as Base } from '@base-ui/react/otp-field'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { FieldFrame, type FieldLook } from './field'

type Props = Omit<FieldLook, 'size'> & {
  label: string
  value: string
  onChange: (value: string) => void
  /** Runs when the last box is filled, so nobody has to press a button. */
  onDone?: (code: string) => void
  length?: number
  hint?: string
  error?: string
  disabled?: boolean
  hideLabel?: boolean
  className?: string
}

/** One box for each digit. A pasted code, or one offered by the phone, fills them all. */
export function CodeField({ value, onChange, onDone, length = 6, ...frame }: Props) {
  return (
    <FieldFrame {...frame}>
      <Base.Root length={length} value={value} onValueChange={(v) => onChange(v)} onValueComplete={(v) => onDone?.(v)} disabled={frame.disabled} dir="ltr" className="flex gap-2 rtl:justify-end">
        {Array.from({ length }, (_, i) => (
          <Base.Input
            key={i}
            aria-label={i ? tr('Digit {i} of {length}', { i: i + 1, length }) : undefined}
            className={cx('h-12 w-full max-w-11 min-w-0 rounded-lg bg-panel text-center text-lg font-[560] ring-inset outline-none focus:ring-2 disabled:opacity-60', frame.error ? 'ring-1 ring-bad' : frame.good ? 'ring-1 ring-good' : 'ring-1 ring-edge/70 focus:ring-ink')}
          />
        ))}
      </Base.Root>
    </FieldFrame>
  )
}
