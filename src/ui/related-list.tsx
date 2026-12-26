import { MagnifyingGlassIcon, PlusIcon, XIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { type Column, DataTable } from './data-table'
import { Dialog } from './dialog'
import { TextField } from './field'
import { Section } from './section'
import { toast } from './toast'

type Props<T> = {
  title: string
  words?: string
  /** What one of them is, such as "sample". Used on the buttons. */
  one: string
  rows: T[]
  /** Everything that could be on the list. */
  all: T[]
  onChange: (rows: T[]) => void
  columns: Column<T>[]
  getId: (row: T) => string
  nameOf: (row: T) => string
  /** A small picture beside each name in the window. */
  art?: (row: T) => ReactNode
  /** More buttons beside Add, such as one that makes a new item. */
  aside?: ReactNode
  empty?: string
  look?: 'boxed' | 'plain'
  level?: 2 | 3
  pageSize?: number
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** What belongs to a record, in a table under it. Taking something off the list doesn't delete it. */
export function RelatedList<T extends object>({ title, words, one, rows, all, onChange, columns, getId, nameOf, art, aside, empty = tr('Nothing here yet.'), look, level, pageSize = 6 }: Props<T>) {
  const [open, setOpen] = useState(false)
  const remove = (row: T) => {
    onChange(rows.filter((r) => getId(r) !== getId(row)))
    toast(tr('{row} is off the list', { row: nameOf(row) }), { undo: () => onChange(rows) })
  }
  const add = (picked: T[]) => {
    onChange([...rows, ...picked])
    setOpen(false)
    toast(picked.length === 1 && picked[0] ? tr('{picked} is on the list', { picked: nameOf(picked[0]) }) : tr('{n} added', { n: picked.length }), { undo: () => onChange(rows) })
  }
  const off: Column<T> = {
    id: 'off', header: tr('Take off the list'), width: 56, buttons: true, value: () => '',
    cell: (r) => <Button look="quiet" size="small" icon aria-label={tr('Take {r} off the list', { r: nameOf(r) })} title={tr('Take off the list')} onClick={() => remove(r)}><XIcon aria-hidden /></Button>,
  }
  return (
    <Section title={title} words={words} look={look} level={level} aside={<>{aside}<Button look="secondary" size="small" onClick={() => setOpen(true)}><PlusIcon aria-hidden />{tr('Add {one}', { one })}</Button></>}>
      <DataTable frame={look === 'plain' ? 'box' : 'open'} label={title} rows={rows} columns={[...columns, off]} getId={getId} nameRow={nameOf} pageSize={pageSize} empty={empty} />
      {open && <Pick one={one} from={all.filter((a) => !rows.some((r) => getId(r) === getId(a)))} getId={getId} nameOf={nameOf} art={art} onAdd={add} onClose={() => setOpen(false)} />}
    </Section>
  )
}

function Pick<T>({ one, from, getId, nameOf, art, onAdd, onClose }: { one: string; from: T[]; getId: (row: T) => string; nameOf: (row: T) => string; art?: (row: T) => ReactNode; onAdd: (rows: T[]) => void; onClose: () => void }) {
  const [words, setWords] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const found = from.filter((r) => words.trim().toLowerCase().split(/\s+/).every((w) => nameOf(r).toLowerCase().includes(w)))
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={tr('Add {one}', { one })}
      actions={<><Button look="secondary" onClick={onClose}>{tr('Cancel')}</Button><Button disabled={!picked.length} onClick={() => onAdd(from.filter((r) => picked.includes(getId(r))))}>{picked.length > 1 ? tr('Add {n}', { n: picked.length }) : tr('Add')}</Button></>}
    >
      {from.length ? (
        <>
          <TextField hideLabel label={tr('Search')} placeholder={tr('Search by name')} autoComplete="off" before={<MagnifyingGlassIcon aria-hidden />} value={words} onValueChange={setWords} />
          <p role="status" className="sr-only">{tr('{n} found', { n: found.length })}</p>
          <ul aria-label={tr('{one} to add', { one: capital(one) })} className="mt-3 max-h-72 min-h-40 overflow-y-auto">
            {found.map((r) => {
              const id = getId(r)
              return (
                <li key={id} className="py-1 ps-0.5">
                  <Checkbox checked={picked.includes(id)} onCheckedChange={(on) => setPicked(on ? [...picked, id] : picked.filter((p) => p !== id))}>
                    {art?.(r)}<span className="min-w-0 flex-1 truncate py-1.5">{nameOf(r)}</span>
                  </Checkbox>
                </li>
              )
            })}
            {!found.length && <li className="py-6 text-center text-ink-2">{tr('Nothing matches')}</li>}
          </ul>
        </>
      ) : <p className="py-4 text-ink-2">{tr('Everything is on the list already.')}</p>}
    </Dialog>
  )
}
