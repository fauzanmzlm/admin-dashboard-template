import { Field } from '@base-ui/react/field'
import { XIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { FieldFrame, fieldBox, type FieldLook } from './field'

type Props = FieldLook & {
  label: string
  value: string[]
  onChange: (value: string[]) => void
  /** Says why a tag can't be added, or returns nothing when it can. */
  check?: (tag: string) => string | undefined
  max?: number
  placeholder?: string
  hint?: string
  error?: string
  disabled?: boolean
  hideLabel?: boolean
  className?: string
}

/** Free text turned into tags. Enter or a comma adds one, and a pasted list adds them all. */
export function TagField({ value, onChange, check, max = 20, placeholder, ...frame }: Props) {
  const [typed, setTyped] = useState('')
  const [problem, setProblem] = useState<string>()
  const [said, setSaid] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const add = (text: string) => {
    const next = [...value]
    const stuck: string[] = []
    let why: string | undefined
    for (const tag of text.split(/[,;\n\t]+/).map((t) => t.trim()).filter(Boolean)) {
      const wrong = next.some((t) => t.toLowerCase() === tag.toLowerCase()) ? tr('{tag} is already there', { tag }) : next.length >= max ? tr('{max} is the most you can add', { max }) : check?.(tag)
      if (wrong) {
        why ??= wrong
        stuck.push(tag)
      } else next.push(tag)
    }
    if (next.length > value.length) {
      onChange(next)
      setSaid(tr('Added {next}', { next: next.slice(value.length).join(', ') }))
    }
    // Leaves what didn't fit in the box, so it can be fixed.
    setTyped(stuck.join(', '))
    setProblem(why)
  }
  const remove = (tag: string) => {
    onChange(value.filter((t) => t !== tag))
    setSaid(tr('Removed {tag}', { tag }))
    setProblem(undefined)
    input.current?.focus()
  }

  return (
    <FieldFrame {...frame} error={problem ?? frame.error}>
      <div className={cx('flex min-h-(--field) cursor-text flex-wrap items-center gap-1 p-1', fieldBox(problem ?? frame.error, frame.disabled, frame.good ? 'good' : undefined))} onClick={(e) => e.target === e.currentTarget && input.current?.focus()}>
        {value.length > 0 && (
          <ul aria-label={tr('{label}, added', { label: frame.label })} className="contents">
            {value.map((tag) => (
              <li key={tag} className="flex h-[calc(var(--field)-0.5rem)] max-w-full items-center rounded-md bg-fill ps-2.5">
                <span className="truncate">{tag}</span>
                <button type="button" disabled={frame.disabled} aria-label={tr('Remove {tag}', { tag })} onClick={() => remove(tag)} className="grid size-[calc(var(--field)-0.5rem)] place-items-center rounded-md hover:bg-fill-strong"><XIcon size={12} aria-hidden /></button>
              </li>
            ))}
          </ul>
        )}
        <Field.Control
          ref={input}
          value={typed}
          placeholder={value.length ? undefined : placeholder}
          className="h-[calc(var(--field)-0.5rem)] min-w-24 flex-1 bg-transparent px-2 outline-none placeholder:text-ink-3"
          onValueChange={(text) => {
            setProblem(undefined)
            if (/[,;\n\t]/.test(text)) add(text)
            else setTyped(text)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && typed.trim()) {
              e.preventDefault()
              add(typed)
            }
            const last = value.at(-1)
            if (e.key === 'Backspace' && !typed && last) remove(last)
          }}
          onBlur={() => typed.trim() && add(typed)}
        />
      </div>
      <span role="status" className="sr-only">{said}</span>
    </FieldFrame>
  )
}
