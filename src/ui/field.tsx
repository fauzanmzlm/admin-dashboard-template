import { Field } from '@base-ui/react/field'
import { CheckCircleIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import { type ComponentProps, type ReactNode, useLayoutEffect, useReducer, useRef } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { retype } from '@/lib/masks'

/** What every field shares, whatever is inside it. */
export type FieldLook = {
  size?: keyof typeof fieldSizes
  /** Says so beside the label. Mark whichever kind is rarer in your form, not both. */
  mark?: 'required' | 'optional'
  /** Good news, such as "This name is free". Takes the place of the hint. */
  good?: string
}
type FrameProps = FieldLook & {
  label: string
  hint?: string
  error?: string
  disabled?: boolean
  hideLabel?: boolean
  className?: string
}

export const fieldSizes = { small: '[--field:var(--small)] text-[0.8125rem]', medium: '', large: '[--field:var(--large)] text-base' }

/** The outline shared by every field. */
export const fieldBox = (error?: string, disabled?: boolean, state?: 'good' | 'fixed') =>
  cx(
    'rounded-lg ring-inset focus-within:ring-2',
    error ? 'ring-1 ring-bad' : state === 'good' ? 'ring-1 ring-good' : state === 'fixed' ? 'ring-1 ring-line focus-within:ring-ink' : 'ring-1 ring-edge/70 focus-within:ring-ink',
    disabled ? 'bg-fill opacity-60' : state === 'fixed' ? 'bg-side' : 'bg-panel',
  )

/** The help, the good news or the error under a field. */
export function FieldNotes({ hint, error, good }: { hint?: string; error?: string; good?: string }) {
  return (
    <>
      {!error && good && <Field.Description className="flex items-start gap-1.5 text-[0.8125rem] text-good"><CheckCircleIcon weight="fill" aria-hidden className="mt-0.75 shrink-0" />{good}</Field.Description>}
      {hint && !error && !good && <Field.Description className="text-[0.8125rem] text-ink-3">{hint}</Field.Description>}
      <Field.Error match={!!error} className="flex items-start gap-1.5 text-[0.8125rem] text-bad">
        <WarningCircleIcon weight="fill" aria-hidden className="mt-0.75 shrink-0" />
        {error}
      </Field.Error>
    </>
  )
}

/** Keeps a label, a control, its hint and its error together, for the eye and for screen readers. */
export function FieldFrame({ label, hint, error, good, mark, size = 'medium', disabled, hideLabel, className, children, labelled }: FrameProps & { children: ReactNode; /** Draws the label itself, for controls that bring their own. */ labelled?: (className: string) => ReactNode }) {
  const look = hideLabel ? 'sr-only' : 'w-fit font-[560]'
  return (
    <Field.Root invalid={!!error} disabled={disabled} className={cx('grid grid-cols-[minmax(0,1fr)] content-start gap-1.5', fieldSizes[size], className)}>
      <div className={hideLabel ? 'contents' : 'flex items-baseline justify-between gap-3'}>
        {labelled ? labelled(look) : <Field.Label className={look}>{label}</Field.Label>}
        {mark && <Field.Description render={<span />} className={hideLabel ? 'sr-only' : 'text-[0.8125rem] text-ink-3 first-letter:uppercase'}>{tr(mark)}</Field.Description>}
      </div>
      {children}
      <FieldNotes {...{ hint, error, good }} />
    </Field.Root>
  )
}

type Props = Omit<ComponentProps<typeof Field.Control>, 'className' | 'size'> & FrameProps & {
  /** Drawn inside the field, before and after the text. */
  before?: ReactNode
  after?: ReactNode
  /** Adds a button that empties the field. Needs `value`. */
  onClear?: () => void
}

export function TextField({ label, hint, error, good, mark, size, before, after, hideLabel, className, disabled, onClear, ...rest }: Props) {
  return (
    <FieldFrame {...{ label, hint, error, good, mark, size, hideLabel, className, disabled }}>
      <div className={cx('flex h-(--field) items-center gap-2 px-3 text-ink-3', fieldBox(error, disabled, rest.readOnly ? 'fixed' : good ? 'good' : undefined))}>
        {before}
        <Field.Control className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" {...rest} />
        {onClear && rest.value && !disabled && (
          <button
            type="button"
            aria-label={tr('Clear {label}', { label })}
            onClick={(e) => {
              e.currentTarget.parentElement?.querySelector('input')?.focus()
              onClear()
            }}
            className="-me-1.5 grid size-6 shrink-0 place-items-center rounded-md hover:bg-fill hover:text-ink"
          >
            <XIcon aria-hidden />
          </button>
        )}
        {after}
      </div>
    </FieldFrame>
  )
}

/** Tidies the text while someone types, and keeps the cursor where they left it. */
export function MaskedField({ tidy, value, onChange, ...rest }: Omit<Props, 'value' | 'onChange' | 'onValueChange' | 'ref'> & { tidy: (typed: string) => string; value: string; onChange: (value: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const cursor = useRef<number>(undefined)
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  useLayoutEffect(() => {
    if (cursor.current === undefined) return
    input.current?.setSelectionRange(cursor.current, cursor.current)
    cursor.current = undefined
  })
  return (
    <TextField
      {...rest}
      ref={input}
      value={value}
      onValueChange={(typed, { event }) => {
        const forward = 'inputType' in event && event.inputType === 'deleteContentForward'
        const next = retype(tidy, value, typed, input.current?.selectionStart ?? typed.length, forward)
        cursor.current = next.cursor
        onChange(next.value)
        redraw()
      }}
    />
  )
}

type AreaProps = Omit<ComponentProps<'textarea'>, 'className' | 'value' | 'onChange'> & FrameProps & {
  value: string
  onChange: (value: string) => void
  /** The most characters allowed. People can go over, and see by how much. */
  limit?: number
}

/** Grows with the text, so nobody has to scroll inside a small box. */
export function TextArea({ label, hint, error, good, mark, size, hideLabel, className, disabled, value, onChange, limit, rows = 3, ...rest }: AreaProps) {
  const left = limit === undefined ? undefined : limit - value.length
  const over = left !== undefined && left < 0
  const words = left === undefined ? undefined : over ? tr('{x} too many', { x: -left }) : tr('{left} left', { left })
  return (
    <FieldFrame {...{ label, hint, good, mark, size, hideLabel, className, disabled }} error={error ?? (over ? tr('Take out {x} {x2}', { x: -left, x2: left === -1 ? tr('character') : tr('characters') }) : undefined)}>
      <div className={cx('grid', fieldBox(error ?? (over ? 'over' : undefined), disabled, rest.readOnly ? 'fixed' : good ? 'good' : undefined))}>
        <Field.Control
          value={value}
          onValueChange={onChange}
          render={<textarea rows={rows} {...rest} />}
          className="field-sizing-content max-h-80 w-full resize-none bg-transparent px-3 py-2 outline-none placeholder:text-ink-3"
          style={{ minHeight: `calc(${rows} * 1lh + 1rem)` }}
        />
        {words && <span aria-hidden className={cx('justify-self-end px-3 pb-2 text-[0.8125rem]', over ? 'text-bad' : 'text-ink-3')}>{words}</span>}
      </div>
      {/* Spoken only near the end, so it doesn't interrupt every key. */}
      <span role="status" className="sr-only">{left !== undefined && left <= 20 ? words : ''}</span>
    </FieldFrame>
  )
}
