import { type Announcements, closestCenter, DndContext } from '@dnd-kit/core'
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CaretDownIcon, CopyIcon, DotsSixVerticalIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { Menu } from './menu'
import { howTo, useDragging } from './sortable'
import { toast } from './toast'
import { Wrong } from './wrong'

type Row = { id: string }
type Set<T> = (part: Partial<T>) => void

type Props<T extends Row> = {
  label: string
  /** What one row is, such as "line". Used on the buttons. */
  one: string
  rows: T[]
  onChange: (rows: T[]) => void
  /** Makes an empty row. */
  blank: () => T
  /** Several kinds of row to choose from, in place of `blank`. */
  kinds?: { label: string; icon?: ReactNode; blank: () => T }[]
  /** Draws the fields of one row. Call `set` with the parts that changed. */
  children: (row: T, set: Set<T>, at: number) => ReactNode
  min?: number
  max?: number
  /** `cards` puts each row in a box. `table` puts the labels in one heading. */
  look?: 'plain' | 'cards' | 'table'
  /** The headings of a table, with a width such as "2fr" or "7rem". Hide the labels of the fields. */
  heads?: [name: string, width: string][]
  /** Names a row, on its card and for screen readers. */
  nameOf?: (row: T, at: number) => string
  /** Lets people put the rows in order, by dragging or with the keyboard. */
  move?: boolean
  /** Adds a button that makes a copy. Say what changes in the copy, or pass true. */
  copy?: boolean | ((row: T) => Partial<T>)
  /** Lets people fold a card down to its name. `closed` starts folded. */
  fold?: 'open' | 'closed'
  /** How many answers in a row need another look. A folded card opens when there are some. */
  wrong?: (row: T) => number
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** The same few fields, as many times as people need. */
export function RowsField<T extends Row>({ label, one, rows, onChange, blank, kinds, children, min = 1, max = 20, look = 'plain', heads = [], nameOf, move, copy, fold, wrong }: Props<T>) {
  const list = useRef<HTMLUListElement>(null)
  const goTo = useRef<number>(undefined)
  const latest = useRef(rows)
  const id = useId()
  const [first] = useState(() => rows.map((r) => r.id))
  useEffect(() => {
    latest.current = rows
    // Puts the keyboard in the new row, or beside the gap a removed row left.
    if (goTo.current === undefined) return
    const row = list.current?.children[Math.min(goTo.current, rows.length - 1)]
    const field = row?.querySelector<HTMLElement>('[data-fields] :is(input, textarea, button)')
    ;(field?.checkVisibility() ? field : row?.querySelector<HTMLElement>('button'))?.focus()
    goTo.current = undefined
  }, [rows])

  const at = (key?: string | number) => rows.findIndex((r) => r.id === key)
  const plainName = (i: number) => `${one} ${i + 1}`
  const say = (key: string | number) => plainName(at(key))
  const announcements: Announcements = {
    onDragStart: ({ active }) => tr('Picked up {id}, place {id2} of {n}.', { id: say(active.id), id2: at(active.id) + 1, n: rows.length }),
    onDragOver: ({ active, over }) => (over ? tr('{id} is now in place {id2} of {n}.', { id: say(active.id), id2: at(over.id) + 1, n: rows.length }) : undefined),
    onDragEnd: ({ active, over }) => tr('Dropped {id} in place {id2}.', { id: say(active.id), id2: at(over?.id ?? active.id) + 1 }),
    onDragCancel: ({ active }) => tr('{id} is back where it was.', { id: say(active.id) }),
  }
  const insert = (row: T, place: number) => {
    goTo.current = place
    onChange(rows.toSpliced(place, 0, row))
  }
  const remove = (row: T, i: number) => {
    goTo.current = i
    onChange(rows.filter((r) => r !== row))
    toast(tr('{i} removed', { i: capital(plainName(i)) }), { undo: () => onChange(latest.current.toSpliced(i, 0, row)) })
  }
  const full = rows.length >= max
  const table = look === 'table'
  const template = heads.map(([, width]) => (width.endsWith('fr') ? `minmax(0,${width})` : width)).join(' ')
  const buttons = 1 + (copy ? 1 : 0)
  const adder = <Button look="secondary" className="justify-self-start" disabled={full} onClick={kinds ? undefined : () => insert(blank(), rows.length)}><PlusIcon aria-hidden />{tr('Add {one}', { one })}</Button>

  const body = (
    <ul ref={list} aria-label={table ? label : undefined} className={cx('grid', table ? 'divide-y divide-line' : 'gap-3')}>
      {rows.map((row, i) => (
        <OneRow
          key={row.id}
          {...{ look, move, fold, template }}
          id={row.id}
          name={plainName(i)}
          title={nameOf?.(row, i) || capital(plainName(i))}
          fresh={!first.includes(row.id)}
          wrong={wrong?.(row) ?? 0}
          buttons={
            <>
              {copy && <Button look="quiet" icon aria-label={tr('Copy {i}', { i: plainName(i) })} title={tr('Copy')} disabled={full} onClick={() => insert({ ...structuredClone(row), ...(copy === true ? undefined : copy(row)), id: crypto.randomUUID() }, i + 1)}><CopyIcon aria-hidden /></Button>}
              <Button look="quiet" icon aria-label={tr('Remove {i}', { i: plainName(i) })} title={tr('Remove')} disabled={rows.length <= min} onClick={() => remove(row, i)}><TrashIcon aria-hidden /></Button>
            </>
          }
        >
          {children(row, (part) => onChange(rows.map((r) => (r === row ? { ...r, ...part } : r))), i)}
        </OneRow>
      ))}
    </ul>
  )
  return (
    <div role="group" aria-label={label} className="grid w-full grid-cols-[minmax(0,1fr)] gap-3">
      <DndContext id={id} sensors={useDragging()} collisionDetection={closestCenter} accessibility={{ announcements, screenReaderInstructions: howTo }} onDragEnd={({ active, over }) => over && active.id !== over.id && onChange(arrayMove(rows, at(active.id), at(over.id)))}>
        <SortableContext items={rows} strategy={verticalListSortingStrategy}>
          {table ? (
            <div className="-m-1 overflow-x-auto p-1">
              <div style={{ minWidth: `${heads.length * 7 + buttons * 2.5}rem` }}>
                <div aria-hidden className="flex items-center gap-2 border-b border-line pb-2 text-[0.8125rem] text-ink-2">
                  {move && <span className="w-8 shrink-0" />}
                  <div className="grid min-w-0 flex-1 gap-2" style={{ gridTemplateColumns: template }}>{heads.map(([name]) => <span key={name} className="truncate">{name}</span>)}</div>
                  <span className="shrink-0" style={{ width: `${buttons * 2.25}rem` }} />
                </div>
                {body}
              </div>
            </div>
          ) : body}
        </SortableContext>
      </DndContext>
      {kinds ? <Menu trigger={adder} entries={kinds.map((k) => ({ label: k.label, icon: k.icon, run: () => insert(k.blank(), rows.length) }))} /> : adder}
    </div>
  )
}

type OneProps = {
  id: string
  name: string
  title: string
  fresh: boolean
  wrong: number
  look: 'plain' | 'cards' | 'table'
  move?: boolean
  fold?: 'open' | 'closed'
  template: string
  buttons: ReactNode
  children: ReactNode
}

function OneRow({ id, name, title, fresh, wrong, look, move, fold, template, buttons, children }: OneProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled: !move })
  // A row someone just added starts open, whatever the others do.
  const [open, setOpen] = useState(fresh || fold !== 'closed')
  const [was, setWas] = useState(wrong)
  const panel = useId()
  if (wrong !== was) {
    setWas(wrong)
    if (wrong > was) setOpen(true)
  }
  // Only up and down, so a row can't leave the list sideways.
  const style = { transform: CSS.Translate.toString(transform && { ...transform, x: 0 }), transition }
  const handle = move && (
    <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={tr('Move {name}', { name })} className="grid h-(--medium) w-8 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-ink-3 hover:bg-fill hover:text-ink active:cursor-grabbing"><DotsSixVerticalIcon aria-hidden weight="bold" className="size-4.5" /></button>
  )
  if (look !== 'cards')
    return (
      <li ref={setNodeRef} style={style} aria-label={name} className={cx('relative flex items-end gap-2', look === 'table' && 'py-2', isDragging && 'z-10 rounded-lg bg-panel shadow-pop')}>
        {handle}
        <div data-fields className={cx('min-w-0 flex-1', look === 'table' && 'grid items-end gap-2')} style={look === 'table' ? { gridTemplateColumns: template } : undefined}>{children}</div>
        <div className="flex shrink-0">{buttons}</div>
      </li>
    )
  const heading = <><span dir="auto" className="min-w-0 truncate font-[560]">{title}</span><Wrong count={wrong} /></>
  return (
    <li ref={setNodeRef} style={style} aria-label={name} className={cx('relative min-w-0 rounded-xl bg-panel ring-1 ring-line', isDragging && 'z-10 shadow-pop')}>
      <div className={cx('flex items-center gap-1 p-1.5', !move && 'ps-3')}>
        {handle}
        {fold ? (
          <button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setOpen(!open)} className="flex h-(--medium) min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 text-start">
            {heading}
            <CaretDownIcon aria-hidden size={14} weight="bold" className={cx('shrink-0 text-ink-3 transition-transform duration-200', open && 'rotate-180')} />
          </button>
        ) : <p className="flex min-w-0 flex-1 items-center gap-2 px-1.5">{heading}</p>}
        <div className="flex shrink-0">{buttons}</div>
      </div>
      <div id={panel} data-fields hidden={!open} className="min-w-0 border-t border-line p-4">{children}</div>
    </li>
  )
}
