import { ClockIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { readTime } from '@/lib/dates'
import { country, time, tr } from '@/lib/i18n'
import { Button } from './button'
import { DateField } from './date-field'
import { type FieldLook, TextField } from './field'
import { PopBox } from './popover'

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3))
const write = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`

type Limits = {
  /** The first and last time allowed, such as 08:00. */
  min?: string
  max?: string
  /** Minutes between the times in the list. Any time can still be typed. */
  step?: number
}

type Props = Limits & FieldLook & {
  label: string
  /** A time such as 09:30. */
  value?: string
  onChange: (value?: string) => void
  hint?: string
  error?: string
  disabled?: boolean
  className?: string
}

/** Type a time or pick one. It reads 9, 930, 9.30 pm and 21:30. */
export function TimeField({ label, value, onChange, hint, error, disabled, className, size, mark, good, min = '00:00', max = '23:59', step = 30 }: Props) {
  const [draft, setDraft] = useState<string>()
  const [problem, setProblem] = useState<string>()
  const [open, setOpen] = useState(false)

  const settle = () => {
    if (draft === undefined) return
    const typed = readTime(draft)
    const wrong = !draft.trim() ? undefined : !typed ? tr('Type a time such as 14:30') : typed < min ? tr('Choose {min} or later', { min }) : typed > max ? tr('Choose {max} or earlier', { max }) : undefined
    setProblem(wrong)
    onChange(wrong ? undefined : typed)
    if (!wrong) setDraft(undefined)
  }
  return (
    <TextField
      label={label}
      hint={hint}
      error={problem ?? error}
      {...{ size, mark, good, disabled, className }}
      placeholder={country.twelveHours ? time('09:00') : tr('HH:MM')}
      autoComplete="off"
      value={draft ?? (value ? time(value) : '')}
      onValueChange={(typed) => {
        setDraft(typed)
        setProblem(undefined)
      }}
      onBlur={settle}
      onKeyDown={(e) => e.key === 'Enter' && settle()}
      after={
        <PopBox label={tr('Times for {label}', { label })} open={open} onOpenChange={setOpen} align="end" trigger={<Button look="quiet" size="small" icon disabled={disabled} className="-me-2" aria-label={tr('Open times for {label}', { label })}><ClockIcon aria-hidden /></Button>}>
          <Times
            {...{ label, min, max, step, value }}
            onPick={(picked) => {
              onChange(picked)
              setDraft(undefined)
              setProblem(undefined)
              setOpen(false)
            }}
          />
        </PopBox>
      }
    />
  )
}

function Times({ label, min, max, step, value, onPick }: Required<Limits> & { label: string; value?: string; onPick: (time: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const list: string[] = []
  for (let n = minutes(min); n <= minutes(max); n += step) list.push(write(n))
  // Start at the chosen time, or the one just before it. With nothing chosen, start at nine.
  const near = Math.max(0, list.findLastIndex((t) => t <= (value ?? '09:00')))
  const [at, setAt] = useState(near)

  useEffect(() => {
    const row = box.current?.children[at] as HTMLElement | undefined
    row?.focus({ preventScroll: true })
    if (!box.current || !row) return
    // Keep some of the times before and after in view.
    box.current.scrollTop = row.offsetTop - box.current.clientHeight / 2 + row.clientHeight / 2
  }, [at])

  return (
    <div
      ref={box}
      role="listbox"
      aria-label={label}
      className="relative -m-2 max-h-64 w-32 overflow-y-auto overscroll-contain"
      onKeyDown={(e) => {
        const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: list.length - 1, PageDown: at + 6, PageUp: at - 6 }[e.key]
        if (to === undefined) return
        e.preventDefault()
        setAt(Math.min(list.length - 1, Math.max(0, to)))
      }}
    >
      {list.map((each, i) => (
        <button key={each} type="button" role="option" aria-selected={each === value} tabIndex={i === at ? 0 : -1} onClick={() => onPick(each)} className={cx('block h-9 w-full rounded-lg px-3 text-start tabular-nums', each === value ? 'bg-act font-[600] text-on-act' : 'hover:bg-fill')}>
          {time(each)}
        </button>
      ))}
    </div>
  )
}

export type Moment = { day?: string; time?: string }

type MomentProps = {
  label: string
  value: Moment
  onChange: (value: Moment) => void
  hint?: string
  /** Shown under the part it is about. */
  errors?: { day?: string; time?: string }
  day?: { min?: string; max?: string; closed?: (day: string) => boolean; closedNote?: string }
  time?: Limits
  today?: string
  disabled?: boolean
  className?: string
}

/** A day and a time, asked together. */
export function DateTimeField({ label, value, onChange, hint, errors, day, time, today, disabled, className }: MomentProps) {
  return (
    <fieldset className={className}>
      <legend className="font-[560]">{label}</legend>
      {hint && <p className="mt-0.5 text-[0.8125rem] text-ink-3">{hint}</p>}
      <div className="mt-2 grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
        <DateField label={tr('Day')} {...day} today={today} disabled={disabled} error={errors?.day} value={value.day} onChange={(d) => onChange({ ...value, day: d })} />
        <TimeField label={tr('Time')} {...time} disabled={disabled} error={errors?.time} value={value.time} onChange={(t) => onChange({ ...value, time: t })} />
      </div>
    </fieldset>
  )
}
