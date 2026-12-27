import { TableIcon, XIcon } from '@phosphor-icons/react'
import { type ReactNode, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { type Column, DataTable } from './data-table'
import { Dialog } from './dialog'
import { FieldFrame, type FieldLook, fieldBox } from './field'

type Props<T> = FieldLook & {
  label: string
  /** What one of them is, such as "order". Used on the buttons. */
  one: string
  rows: T[]
  columns: Column<T>[]
  getId: (row: T) => string
  nameOf: (row: T) => string
  /** The ids of what is chosen. */
  value: string[]
  onChange: (value: string[]) => void
  /** Lets people choose several. */
  many?: boolean
  art?: (row: T) => ReactNode
  search?: string
  /** Extra filters, beside the search. */
  filters?: ReactNode
  hint?: string
  error?: string
  disabled?: boolean
  className?: string
}

/** Choose from a full table in a window, for when a name alone isn't enough to tell things apart. */
export function TablePick<T extends object>({ label, one, rows, columns, getId, nameOf, value, onChange, many, art, search = tr('Search'), filters, className, ...look }: Props<T>) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const chosen = value.flatMap((id) => rows.find((r) => getId(r) === id) ?? [])
  const { error, disabled, good } = look
  const done = (next: string[]) => {
    onChange(next)
    setOpen(false)
  }
  const choose: Column<T> = {
    id: 'choose', header: tr('Choose'), width: 92, buttons: true, value: () => '',
    cell: (r) => <Button look="secondary" size="small" aria-label={tr('Choose {r}', { r: nameOf(r) })} onClick={() => done([getId(r)])}>{tr('Choose')}</Button>,
  }
  return (
    <>
    <FieldFrame label={label} className={className} {...look} labelled={(c) => <span className={c}>{label}</span>}>
      <div role="group" aria-label={label} className={cx('flex min-h-(--field) items-center gap-1 p-0.5', fieldBox(error, disabled, good ? 'good' : undefined))}>
        <ul className="flex min-w-0 flex-1 flex-wrap gap-1">
          {chosen.map((r) => (
            <li key={getId(r)} className="flex h-[calc(var(--field)-0.5rem)] max-w-full items-center gap-1.5 rounded-md bg-fill ps-2">
              {art?.(r)}
              <span className="truncate">{nameOf(r)}</span>
              <button type="button" disabled={disabled} aria-label={tr('Remove {r}', { r: nameOf(r) })} onClick={() => { onChange(value.filter((id) => id !== getId(r))); button.current?.focus() }} className="grid size-7 place-items-center rounded-md hover:bg-fill-strong"><XIcon size={12} aria-hidden /></button>
            </li>
          ))}
          {!chosen.length && <li className="px-2 text-ink-3">{many ? tr('None yet') : tr('No {one} yet', { one })}</li>}
        </ul>
        <Button ref={button} look="quiet" size="small" disabled={disabled} aria-invalid={error ? true : undefined} aria-label={`${chosen.length && !many ? tr('Change') : tr('Choose')} ${one}`} onClick={() => setOpen(true)} className="h-[calc(var(--field)-0.5rem)]! self-start"><TableIcon aria-hidden />{chosen.length && !many ? tr('Change') : tr('Choose')}</Button>
      </div>
    </FieldFrame>
    {/* Outside the field, or its label would name everything in the window. */}
      <Dialog size="large" open={open} onOpenChange={setOpen} title={many ? tr('Add to {label}{label2}', { label: label.charAt(0).toLowerCase(), label2: label.slice(1) }) : tr('Choose {x} {one}', { x: /^[aeiou]/i.test(one) ? tr('an') : 'a', one })}>
        <div className="min-h-80">
          <DataTable<T>
            label={label}
            rows={many ? rows.filter((r) => !value.includes(getId(r))) : rows}
            columns={many ? columns : [...columns, choose]}
            getId={getId} nameRow={nameOf} search={search} filters={filters} pageSize={6} height="compact" frame="open"
            actions={many ? (picked) => <Button size="small" onClick={() => done([...value, ...picked.map(getId)])}>{tr('Add {n}', { n: picked.length })}</Button> : undefined}
            empty={tr('Nothing left to choose.')}
          />
        </div>
      </Dialog>
    </>
  )
}
