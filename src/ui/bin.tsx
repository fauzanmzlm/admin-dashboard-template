import { ArrowCounterClockwiseIcon, TrashIcon } from '@phosphor-icons/react'
import { daysBetween } from '@/lib/dates'
import { count, day } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Empty } from './bits'
import { Button } from './button'
import { ask } from './center-alert'
import { type Column, DataTable } from './data-table'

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
  const some = (list: Binned<T>[]) => (list.length === 1 && list[0] ? nameOf(list[0]) : `${count(list.length)} ${names[1]}`)
  const erase = async (list: Binned<T>[]) => {
    if (await ask(tr('Delete {list} for good?', { list: some(list) }), { detail: tr('This can\'t be undone.'), yes: tr('Delete for good'), danger: true })) onErase(list)
  }
  const left = (r: Binned<T>) => Math.max(0, keep - daysBetween(r.binned, today))
  const all: Column<Binned<T>>[] = [
    ...columns,
    { id: 'binned', header: tr('Deleted'), width: 120, value: (r) => r.binned, cell: (r) => day(r.binned) },
    { id: 'left', header: tr('Stays for'), width: 120, value: left, cell: (r) => <span className={left(r) <= 3 ? 'text-bad' : undefined}>{left(r)} {left(r) === 1 ? tr('day') : tr('days')}</span> },
    {
      id: 'do', header: tr('Actions'), width: 180, buttons: true, value: () => '',
      cell: (r) => (
        <span className="flex justify-end gap-1">
          <Button look="secondary" size="small" aria-label={tr('Put back {r}', { r: nameOf(r) })} onClick={() => onBack([r])}>{tr('Put back')}</Button>
          <Button look="quiet" size="small" icon aria-label={tr('Delete {r} for good', { r: nameOf(r) })} title={tr('Delete for good')} onClick={() => void erase([r])}><TrashIcon aria-hidden /></Button>
        </span>
      ),
    },
  ]
  return (
    <>
      {rows.length ? (
        <DataTable
          label={tr('Deleted {names}', { names: names[1] })} rows={rows} columns={all} getId={getId} nameRow={nameOf} sort={{ id: 'binned', desc: true }}
          filters={<Button look="quiet" onClick={() => void erase(rows)}>{tr('Empty the bin')}</Button>}
          actions={(picked, done) => (
            <>
              <Button look="secondary" onClick={() => { onBack(picked); done() }}><ArrowCounterClockwiseIcon aria-hidden />{tr('Put back')}</Button>
              <Button look="danger" onClick={() => void erase(picked)}>{tr('Delete for good')}</Button>
            </>
          )}
        />
      ) : <Empty title={tr('The bin is empty')}>{tr('Deleted {names} stay here for {keep} days.', { names: names[1], keep })}</Empty>}
    </>
  )
}
