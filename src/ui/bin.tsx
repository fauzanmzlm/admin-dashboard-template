import { ArrowCounterClockwiseIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { daysBetween } from '@/lib/dates'
import { count, day } from '@/lib/format'
import { Empty } from './bits'
import { Button } from './button'
import { type Column, DataTable } from './data-table'
import { Dialog } from './dialog'

export type Binned<T> = T & { /** The day it was deleted. */ binned: string }
type Props<T> = {
  /** What is in it, for one and for many: ['product', 'products']. */
  names: [one: string, many: string]
  rows: Binned<T>[]
  getId: (row: T) => string
  nameOf: (row: T) => string
  /** The columns to know something by. The deleted date and the buttons come after them. */
  columns: Column<Binned<T>>[]
  /** How many days things stay. Your server does the clearing. */
  keep: number
  today: string
  onBack: (rows: Binned<T>[]) => void
  onErase: (rows: Binned<T>[]) => void
}

/** Deleted things, with a way to put them back until their time is up. */
export function Bin<T extends object>({ names, rows, getId, nameOf, columns, keep, today, onBack, onErase }: Props<T>) {
  const [erasing, setErasing] = useState<Binned<T>[]>([])
  const some = (list: Binned<T>[]) => (list.length === 1 && list[0] ? nameOf(list[0]) : `${count(list.length)} ${names[1]}`)
  const left = (r: Binned<T>) => Math.max(0, keep - daysBetween(r.binned, today))
  const all: Column<Binned<T>>[] = [
    ...columns,
    { id: 'binned', header: 'Deleted', width: 120, value: (r) => r.binned, cell: (r) => day(r.binned) },
    { id: 'left', header: 'Stays for', width: 120, value: left, cell: (r) => <span className={left(r) <= 3 ? 'text-bad' : undefined}>{left(r)} {left(r) === 1 ? 'day' : 'days'}</span> },
    {
      id: 'do', header: 'Actions', width: 180, buttons: true, value: () => '',
      cell: (r) => (
        <span className="flex justify-end gap-1">
          <Button look="secondary" size="small" aria-label={`Put back ${nameOf(r)}`} onClick={() => onBack([r])}>Put back</Button>
          <Button look="quiet" size="small" icon aria-label={`Delete ${nameOf(r)} for good`} title="Delete for good" onClick={() => setErasing([r])}><TrashIcon aria-hidden /></Button>
        </span>
      ),
    },
  ]
  return (
    <>
      {rows.length ? (
        <DataTable
          label={`Deleted ${names[1]}`} rows={rows} columns={all} getId={getId} nameRow={nameOf} sort={{ id: 'binned', desc: true }}
          filters={<Button look="quiet" onClick={() => setErasing(rows)}>Empty the bin</Button>}
          actions={(picked, done) => (
            <>
              <Button look="secondary" onClick={() => { onBack(picked); done() }}><ArrowCounterClockwiseIcon aria-hidden />Put back</Button>
              <Button look="danger" onClick={() => setErasing(picked)}>Delete for good</Button>
            </>
          )}
        />
      ) : <Empty title="The bin is empty">Deleted {names[1]} stay here for {keep} days.</Empty>}
      <Dialog
        open={erasing.length > 0} onOpenChange={(open) => !open && setErasing([])}
        title={`Delete ${some(erasing)} for good?`} intro="This can't be undone."
        actions={<><Button look="secondary" onClick={() => setErasing([])}>Cancel</Button><Button look="danger" onClick={() => { onErase(erasing); setErasing([]) }}>Delete for good</Button></>}
      />
    </>
  )
}
