import { Slider as Base } from '@base-ui/react/slider'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

type Props<V extends number | [number, number]> = {
  label: string
  /** One number, or two for a range. */
  value: V
  onChange: (value: V) => void
  min?: number
  max?: number
  step?: number
  /** Writes the value for people, such as RM40. */
  format?: (n: number) => string
  /** Values to mark under the line. */
  marks?: number[]
  disabled?: boolean
  className?: string
}

export function Slider<V extends number | [number, number]>({ label, value, onChange, min = 0, max = 100, step = 1, format = String, marks, disabled, className }: Props<V>) {
  const range = Array.isArray(value)
  const thumb = 'size-5 rounded-full bg-panel shadow-[0_1px_3px_rgb(0_0_0/0.25)] ring-2 ring-act outline-offset-3 has-focus-visible:outline-2 has-focus-visible:outline-ink'
  return (
    <Base.Root value={value} onValueChange={(v) => onChange(v as V)} min={min} max={max} step={step} disabled={disabled} thumbAlignment="edge" className={cx('grid w-full grid-cols-[1fr_auto] gap-x-4', disabled && 'opacity-45', className)}>
      <Base.Label className="font-[560]">{label}</Base.Label>
      <Base.Value className="text-ink-2">{(_, all) => all.map(format).join(' to ')}</Base.Value>
      <Base.Control className="col-span-2 flex h-9 touch-none items-center">
        <Base.Track className="h-1.5 w-full rounded-full bg-fill-strong">
          <Base.Indicator className="rounded-full bg-act" />
          {range ? (
            <>
              <Base.Thumb index={0} aria-label={tr('{label}, from', { label })} getAriaValueText={(_, n) => format(n)} className={thumb} />
              <Base.Thumb index={1} aria-label={tr('{label}, to', { label })} getAriaValueText={(_, n) => format(n)} className={thumb} />
            </>
          ) : (
            <Base.Thumb getAriaValueText={(_, n) => format(n)} className={thumb} />
          )}
        </Base.Track>
      </Base.Control>
      {marks && (
        <div aria-hidden className="relative col-span-2 mx-2.5 h-5 text-[0.8125rem] text-ink-3">
          {marks.map((m) => (
            <span key={m} className="absolute -translate-x-1/2 rtl:translate-x-1/2" style={{ insetInlineStart: `${((m - min) / (max - min)) * 100}%` }}>{format(m)}</span>
          ))}
        </div>
      )}
    </Base.Root>
  )
}
