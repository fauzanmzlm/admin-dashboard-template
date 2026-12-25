import { CalendarBlankIcon, CaretLeftIcon, CaretRightIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type ReactNode, useId, useState } from 'react'
import { cx } from '@/lib/cx'
import { addPeriods, endOf, type Period, periodName, startOf, todayIso } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { Calendar, type Range } from './calendar'
import { type FieldLook, fieldBox, fieldSizes } from './field'
import { PeriodGrid } from './period-grid'
import { PopBox } from './popover'

type Shared = Pick<FieldLook, 'size'> & {
  label: string
  hint?: string
  error?: string
  today?: string
  min?: string
  max?: string
  disabled?: boolean
  hideLabel?: boolean
  className?: string
}

type FrameProps = Pick<Shared, 'size' | 'hideLabel' | 'label' | 'hint' | 'error' | 'disabled' | 'className'> & {
  text: string
  open: boolean
  onOpen: (open: boolean) => void
  before?: ReactNode
  after?: ReactNode
  children: ReactNode
}

function Frame({ size = 'medium', label, hideLabel, hint, error, disabled, className, text, open, onOpen, before, after, children }: FrameProps) {
  const id = useId()
  const note = error ?? hint
  return (
    <div className={cx('grid content-start gap-1.5', fieldSizes[size], className)}>
      <span id={id} className={hideLabel ? 'sr-only' : 'w-fit font-[560]'}>{label}</span>
      <div className="flex items-center gap-1">
        {before}
        <PopBox
          label={label}
          open={open}
          onOpenChange={onOpen}
          trigger={
            <button type="button" id={`${id}b`} disabled={disabled} aria-labelledby={`${id} ${id}b`} aria-describedby={note ? `${id}n` : undefined} className={cx('flex h-(--field) min-w-0 flex-1 items-center gap-2 px-3 text-start hover:bg-fill', fieldBox(error, disabled))}>
              <CalendarBlankIcon aria-hidden className="shrink-0 text-ink-3" />
              <span className="truncate">{text}</span>
            </button>
          }
        >
          {children}
        </PopBox>
        {after}
      </div>
      {note && (
        <p id={`${id}n`} className={cx('flex items-start gap-1.5 text-[0.8125rem]', error ? 'text-bad' : 'text-ink-3')}>
          {error && <WarningCircleIcon weight="fill" aria-hidden className="mt-0.75 shrink-0" />}
          {note}
        </p>
      )}
    </div>
  )
}

type FieldProps = Shared & {
  /** What people choose. */
  unit: Period
  /** The first day of the chosen one, such as 2026-12-01 for December. */
  value?: string
  onChange: (value: string) => void
  /** Adds buttons for the one before and the one after. */
  steps?: boolean
}

/** Choose one week, month, quarter or year. */
export function PeriodField({ unit, value, onChange, steps, label, today = todayIso(), min, max, ...rest }: FieldProps) {
  const [open, setOpen] = useState(false)
  const pick = (day: string) => {
    onChange(day)
    setOpen(false)
  }
  const step = (n: number) => {
    const to = addPeriods(startOf(value ?? today, unit), unit, n)
    const off = rest.disabled || (n < 0 ? !!min && endOf(to, unit) < min : !!max && to > max)
    return (
      <Button look="quiet" icon aria-label={`${n < 0 ? tr('Previous') : tr('Next')} ${tr(unit)}`} disabled={off} onClick={() => onChange(to)}>
        {n < 0 ? <CaretLeftIcon aria-hidden className="rtl:-scale-x-100" /> : <CaretRightIcon aria-hidden className="rtl:-scale-x-100" />}
      </Button>
    )
  }
  return (
    <Frame {...rest} label={label} text={value ? periodName(value, unit) : tr('Choose a {unit}', { unit: tr(unit) })} open={open} onOpen={setOpen} before={steps && step(-1)} after={steps && step(1)}>
      {unit === 'week' ? (
        <Calendar autoFocus weekly label={label} today={today} min={min} max={max} value={value ? { from: startOf(value, unit), to: endOf(value, unit) } : {}} onPick={pick} />
      ) : (
        <div className="w-63">
          <PeriodGrid autoFocus unit={unit} label={label} today={today} min={min} max={max} value={{ from: value }} onPick={pick} />
        </div>
      )}
    </Frame>
  )
}

type RangeProps = Shared & {
  unit: Exclude<Period, 'week'>
  /** The first and the last day of the whole stretch. */
  value: Range
  onChange: (value: Range) => void
}

/** Two presses choose the first and the last one, in either order. */
export function PeriodRange({ unit, value, onChange, label, today = todayIso(), min, max, ...rest }: RangeProps) {
  const [open, setOpen] = useState(false)
  const [first, setFirst] = useState<string>()
  const { from, to } = value
  return (
    <Frame
      {...rest}
      label={label}
      text={from && to ? (startOf(from, unit) === startOf(to, unit) ? periodName(from, unit) : tr('{from} to {to}', { from: periodName(from, unit), to: periodName(to, unit) })) : tr('Choose {unit}s', { unit: tr(unit) })}
      open={open}
      onOpen={(next) => {
        setOpen(next)
        setFirst(undefined)
      }}
    >
      <div className="w-63">
        <PeriodGrid
          autoFocus
          unit={unit}
          label={label}
          today={today}
          min={min}
          max={max}
          open={!!first}
          value={first ? { from: first } : value}
          onPick={(day) => {
            if (!first) return setFirst(day)
            const [a, b] = day < first ? [day, first] : [first, day]
            onChange({ from: a, to: endOf(b, unit) })
            setFirst(undefined)
            setOpen(false)
          }}
        />
        <p role="status" className="mt-3 border-t border-line pt-3 text-ink-2">{first ? tr('From {first}. Now choose the last {unit}.', { first: periodName(first, unit), unit: tr(unit) }) : tr('Choose the first {unit}.', { unit: tr(unit) })}</p>
      </div>
    </Frame>
  )
}
