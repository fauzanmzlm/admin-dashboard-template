import { Switch } from '@base-ui/react/switch'
import { useEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Select } from './select'

type NumberProps = {
  /** What is being changed, such as "Kinta, Price". */
  name: string
  value: number
  show: (n: number) => string
  /** Says what is wrong with a number, or nothing when it is fine. */
  check: (n: number) => string | undefined
  onSave: (n: number) => void
  /** After Enter, such as moving to the cell below. */
  onDown?: () => void
}

/** A number in a table that turns into a field when pressed. */
export function EditCell({ name, value, show, check, onSave, onDown }: NumberProps) {
  const [draft, setDraft] = useState<string>()
  const [problem, setProblem] = useState<string>()
  const button = useRef<HTMLButtonElement>(null)
  const back = useRef(false)
  useEffect(() => {
    if (draft === undefined && back.current) button.current?.focus()
    back.current = false
  }, [draft])

  const save = () => {
    if (draft === undefined) return true
    const n = Number(draft.replace(/[\s,%RM]|RM/gi, ''))
    const wrong = !draft.trim() || Number.isNaN(n) ? tr('Type a number') : check(n)
    setProblem(wrong)
    if (wrong) return false
    if (n !== value) onSave(n)
    setDraft(undefined)
    return true
  }
  const cancel = () => {
    back.current = true
    setProblem(undefined)
    setDraft(undefined)
  }

  if (draft === undefined)
    return <button ref={button} type="button" data-cell={name} aria-label={tr('{name}, {value}, change', { name, value: show(value) })} onClick={() => setDraft(String(value))} className="h-9 w-full rounded-md px-2 text-end hover:ring-1 hover:ring-edge hover:ring-inset">{show(value)}</button>
  return (
    <span className="relative block">
      <input
        autoFocus
        inputMode="decimal"
        aria-label={name}
        aria-invalid={!!problem}
        aria-describedby={problem && 'cell-problem'}
        value={draft}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setDraft(e.target.value)
          setProblem(undefined)
        }}
        // Leaving with a wrong value puts the old one back, so nothing half-typed is kept.
        onBlur={() => save() || cancel()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') cancel()
          if (e.key === 'Tab' && !save()) e.preventDefault()
          if (e.key === 'Enter') {
            e.preventDefault()
            if (save()) onDown?.()
          }
        }}
        className={cx('h-9 w-full rounded-md bg-panel px-2 text-end ring-2 outline-none ring-inset', problem ? 'ring-bad' : 'ring-ink')}
      />
      {problem && <span id="cell-problem" role="alert" className="absolute end-0 top-full z-2 mt-1 rounded-md bg-pop px-2 py-1 text-[0.8125rem] whitespace-nowrap text-bad shadow-pop">{problem}</span>}
    </span>
  )
}

/** On or off, right in the row. */
export function SwitchCell({ name, checked, onChange }: { name: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <Switch.Root aria-label={name} checked={checked} onCheckedChange={(on) => onChange(on)} className="flex h-6 w-10 shrink-0 rounded-full bg-edge p-0.5 transition-colors data-checked:bg-act">
      <Switch.Thumb className="size-5 rounded-full bg-bg transition-transform duration-150 data-checked:translate-x-4 rtl:data-checked:-translate-x-4" />
    </Switch.Root>
  )
}

/** One of a few choices, right in the row. */
export function SelectCell<V extends string>({ name, value, options, onChange }: { name: string; value: V; options: readonly V[]; onChange: (value: V) => void }) {
  return <Select hideLabel size="small" label={name} className="w-full" value={value} onChange={onChange} options={options.map((o) => ({ value: o, label: o }))} />
}
