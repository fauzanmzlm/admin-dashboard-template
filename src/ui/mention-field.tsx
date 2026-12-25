import { useId, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Avatar } from './avatar'
import { TextArea } from './field'

type Person = { name: string; note?: string }
type Props = { label: string; people: Person[]; value: string; onChange: (value: string) => void; hint?: string; error?: string; placeholder?: string; className?: string }

/** Everyone named with an @ in the text, for sending them a message. */
export const mentioned = (text: string, people: Person[]) => people.filter((p) => text.includes(`@${p.name}`))
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Type @ and a few letters to name someone. */
export function MentionField({ label, people, value, onChange, hint = tr('Type @ to name someone'), className, ...rest }: Props) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const [cursor, setCursor] = useState(0)
  const [at, setAt] = useState(0)
  const [closed, setClosed] = useState(true)
  const asked = /(?:^|\s)@([\p{L}]*(?: [\p{L}]*)?)$/u.exec(value.slice(0, cursor))?.[1]
  const found = asked === undefined || closed ? [] : people.filter((p) => plain(p.name).split(' ').some((_, i, all) => all.slice(i).join(' ').startsWith(plain(asked)))).slice(0, 5)
  const near = Math.min(at, found.length - 1)

  const choose = (person: Person) => {
    const start = cursor - (asked?.length ?? 0)
    const next = `${value.slice(0, start)}${person.name} ${value.slice(cursor)}`
    const to = start + person.name.length + 1
    onChange(next)
    setCursor(to)
    setClosed(true)
    requestAnimationFrame(() => {
      const area = box.current?.querySelector('textarea')
      area?.focus()
      area?.setSelectionRange(to, to)
    })
  }
  return (
    <div ref={box} className={cx('relative w-full', className)}>
      <TextArea
        {...rest}
        label={label}
        hint={hint}
        value={value}
        aria-autocomplete="list"
        aria-controls={found.length ? id : undefined}
        aria-activedescendant={found.length ? `${id}-${near}` : undefined}
        onChange={(text) => {
          onChange(text)
          setCursor(box.current?.querySelector('textarea')?.selectionStart ?? text.length)
          setClosed(false)
          setAt(0)
        }}
        onSelect={(e) => setCursor(e.currentTarget.selectionStart)}
        onBlur={() => setClosed(true)}
        onKeyDown={(e) => {
          const person = found[near]
          if (!person) return
          if (e.key === 'ArrowDown') setAt((near + 1) % found.length)
          else if (e.key === 'ArrowUp') setAt((near - 1 + found.length) % found.length)
          else if (e.key === 'Enter' || e.key === 'Tab') choose(person)
          else if (e.key === 'Escape') setClosed(true)
          else return
          e.preventDefault()
        }}
      />
      <span role="status" className="sr-only">{found.length ? tr('{n} {x}, use the arrow keys', { n: found.length, x: found.length === 1 ? tr('person') : tr('people') }) : ''}</span>
      {found.length > 0 && (
        <ul id={id} role="listbox" aria-label={tr('People')} className="absolute inset-x-0 top-full z-20 mt-1 max-w-72 rounded-xl bg-pop p-1 shadow-pop">
          {found.map((p, i) => (
            <li key={p.name} id={`${id}-${i}`} role="option" aria-selected={i === near} onPointerEnter={() => setAt(i)} onPointerDown={(e) => e.preventDefault()} onClick={() => choose(p)} className={cx('flex min-h-11 cursor-default items-center gap-2.5 rounded-lg px-2.5', i === near && 'bg-fill')}>
              <Avatar name={p.name} size="small" decorative />
              <span className="min-w-0"><span className="block truncate">{p.name}</span>{p.note && <span className="block truncate text-[0.8125rem] text-ink-2">{p.note}</span>}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
