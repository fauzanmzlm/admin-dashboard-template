import { PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef } from 'react'
import { Button } from './button'
import { toast } from './toast'

type Props<T extends { id: string }> = {
  label: string
  /** What one row is, such as "line". Used on the buttons. */
  one: string
  rows: T[]
  onChange: (rows: T[]) => void
  /** Makes an empty row. */
  blank: () => T
  /** Draws the fields of one row. Call `set` with the parts that changed. */
  children: (row: T, set: (part: Partial<T>) => void, at: number) => ReactNode
  min?: number
  max?: number
}

/** The same few fields, as many times as people need. */
export function RowsField<T extends { id: string }>({ label, one, rows, onChange, blank, children, min = 1, max = 20 }: Props<T>) {
  const list = useRef<HTMLUListElement>(null)
  const goTo = useRef<number>(undefined)
  const latest = useRef(rows)
  useEffect(() => {
    latest.current = rows
    // Puts the keyboard in the new row, or beside the gap a removed row left.
    if (goTo.current === undefined) return
    const row = list.current?.children[Math.min(goTo.current, rows.length - 1)]
    row?.querySelector<HTMLElement>('input, button')?.focus()
    goTo.current = undefined
  }, [rows])

  const remove = (row: T, at: number) => {
    goTo.current = at
    onChange(rows.filter((r) => r !== row))
    toast(`${one.charAt(0).toUpperCase()}${one.slice(1)} ${at + 1} removed`, { undo: () => onChange(latest.current.toSpliced(at, 0, row)) })
  }
  return (
    <div role="group" aria-label={label} className="grid w-full gap-3">
      <ul ref={list} className="grid gap-3">
        {rows.map((row, i) => (
          <li key={row.id} aria-label={`${one} ${i + 1}`} className="flex items-end gap-2">
            <div className="min-w-0 flex-1">{children(row, (part) => onChange(rows.map((r) => (r === row ? { ...r, ...part } : r))), i)}</div>
            <Button look="quiet" icon aria-label={`Remove ${one} ${i + 1}`} disabled={rows.length <= min} onClick={() => remove(row, i)} className="mb-0.5"><TrashIcon aria-hidden /></Button>
          </li>
        ))}
      </ul>
      <Button
        look="secondary"
        className="justify-self-start"
        disabled={rows.length >= max}
        onClick={() => {
          goTo.current = rows.length
          onChange([...rows, blank()])
        }}
      >
        <PlusIcon aria-hidden />Add {one}
      </Button>
    </div>
  )
}
