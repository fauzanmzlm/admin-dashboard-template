import { Popover } from '@base-ui/react/popover'
import { CalendarBlankIcon } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { cx } from '@/lib/cx'
import { daysBetween, readDate, shortDate, todayIso } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { Calendar, type Range } from './calendar'
import { type FieldLook, fieldBox, fieldSizes, TextField } from './field'

type Limits = { today?: string; min?: string; max?: string; closed?: (day: string) => boolean }

const popup = 'pop-motion max-w-[calc(100vw-1rem)] rounded-xl bg-pop p-4 shadow-pop outline-none'

type DateProps = Limits & FieldLook & {
  hideLabel?: boolean
  label: string
  /** A date such as 2026-12-28. */
  value?: string
  onChange: (value?: string) => void
  hint?: string
  error?: string
  /** Said when someone types a closed day. */
  closedNote?: string
  /** Asks for the year and month first, for dates long ago such as a birthday. */
  startWith?: 'years'
  disabled?: boolean
  className?: string
}

/** Type a date or pick one. It reads 28/12/2026, 28.12.26 and 28 Dec. */
export function DateField({ label, value, onChange, hint, error, closedNote = tr('That day is not available'), startWith, disabled, className, size, mark, good, hideLabel, ...limits }: DateProps) {
  const today = limits.today ?? todayIso()
  const [draft, setDraft] = useState<string>()
  const [problem, setProblem] = useState<string>()
  const [open, setOpen] = useState(false)

  const settle = () => {
    if (draft === undefined) return
    const day = readDate(draft, today)
    const wrong = !draft.trim()
      ? undefined
      : !day
        ? tr('Type a date such as 28/12/2026')
        : limits.min && day < limits.min
          ? tr('Choose {min} or later', { min: shortDate(limits.min) })
          : limits.max && day > limits.max
            ? tr('Choose {max} or earlier', { max: shortDate(limits.max) })
            : limits.closed?.(day)
              ? closedNote
              : undefined
    setProblem(wrong)
    onChange(wrong ? undefined : day)
    if (!wrong) setDraft(undefined)
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <TextField
        label={label}
        hint={hint}
        error={problem ?? error}
        {...{ size, mark, good, disabled, className, hideLabel }}
        placeholder={tr('DD/MM/YYYY')}
        autoComplete="off"
        value={draft ?? (value ? shortDate(value) : '')}
        onValueChange={(typed) => {
          setDraft(typed)
          setProblem(undefined)
        }}
        onBlur={settle}
        onKeyDown={(e) => e.key === 'Enter' && settle()}
        after={<Popover.Trigger disabled={disabled} render={<Button look="quiet" size="small" icon className="-me-2" aria-label={tr('Open calendar for {label}', { label })} />}><CalendarBlankIcon aria-hidden /></Popover.Trigger>}
      />
      <Popover.Portal>
        <Popover.Positioner sideOffset={10} align="end" className="z-50">
          <Popover.Popup aria-label={tr('Calendar for {label}', { label })} initialFocus={false} className={popup}>
            <Calendar
              autoFocus
              label={label}
              startWith={startWith}
              {...limits}
              today={today}
              value={{ from: value, to: value }}
              onPick={(day) => {
                onChange(day)
                setDraft(undefined)
                setProblem(undefined)
                setOpen(false)
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

type RangeProps = Limits & Pick<FieldLook, 'size'> & {
  label: string
  value: Range
  onChange: (value: Range) => void
  /** Ready-made ranges, listed beside the calendar. */
  shortcuts?: { label: string; from: string; to: string }[]
  disabled?: boolean
  className?: string
}

/** Two presses choose a start and an end, in either order. */
export function DateRange({ label, value, onChange, shortcuts, disabled, className, size = 'medium', ...limits }: RangeProps) {
  const [open, setOpen] = useState(false)
  const [first, setFirst] = useState<string>()
  const id = useId()
  const length = value.from && value.to ? daysBetween(value.from, value.to) + 1 : 0

  const change = (range: Range) => {
    onChange(range)
    setFirst(undefined)
    setOpen(false)
  }
  return (
    <div className={cx('grid gap-1.5', fieldSizes[size], className)}>
      <span id={id} className="w-fit font-[560]">{label}</span>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          setFirst(undefined)
        }}
      >
        <Popover.Trigger id={`${id}b`} aria-labelledby={`${id} ${id}b`} disabled={disabled} className={cx('flex h-(--field) items-center gap-2 px-3 text-start hover:bg-fill', fieldBox(undefined, disabled))}>
          <CalendarBlankIcon aria-hidden className="text-ink-3" />
          <span className="flex-1 truncate"><bdi>{value.from && value.to ? tr('{from} to {to}', { from: shortDate(value.from), to: shortDate(value.to) }) : tr('Choose dates')}</bdi></span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner sideOffset={8} align="start" className="z-50">
            <Popover.Popup aria-label={label} initialFocus={false} className={popup}>
              <div className="flex gap-4 max-md:flex-col">
                {shortcuts && (
                  <ul aria-label={tr('Quick choices')} className="flex gap-1 md:w-36 md:flex-col md:border-e md:border-line md:pe-4 max-md:flex-wrap">
                    {shortcuts.map((s) => (
                      <li key={s.label}>
                        <button type="button" aria-pressed={s.from === value.from && s.to === value.to} onClick={() => change({ from: s.from, to: s.to })} className="h-9 w-full rounded-lg px-2.5 text-start hover:bg-fill aria-pressed:bg-fill-strong aria-pressed:font-[560]">{s.label}</button>
                      </li>
                    ))}
                  </ul>
                )}
                <div>
                  <Calendar
                    autoFocus
                    label={label}
                    months={2}
                    {...limits}
                    value={first ? { from: first } : value}
                    onPick={(day) => {
                      if (!first) return setFirst(day)
                      change(day < first ? { from: day, to: first } : { from: first, to: day })
                    }}
                  />
                  <p role="status" className="mt-3 border-t border-line pt-3 text-ink-2">
                    {first ? tr('From {first}. Now choose the last day.', { first: shortDate(first) }) : length ? (length === 1 ? tr('1 day') : tr('{n} days', { n: length })) : tr('Choose the first day.')}
                  </p>
                </div>
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
