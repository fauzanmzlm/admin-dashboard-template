import { type Announcements, closestCenter, DndContext } from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { DotsSixVerticalIcon } from '@phosphor-icons/react'
import { type CSSProperties, type ReactNode, type Ref, useId } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { howTo, useDragging } from './sortable'

/** Goes around a table whose rows people put in their own order. */
export function ArrangeRows({ ids, nameOf, onMove, children }: { ids: string[]; nameOf: (id: string) => string; onMove: (id: string, over: string) => void; children: ReactNode }) {
  const id = useId()
  const place = (key?: string | number) => ids.indexOf(String(key)) + 1
  const name = (key: string | number) => nameOf(String(key))
  const announcements: Announcements = {
    onDragStart: ({ active }) => tr('Picked up {id}, place {id2} of {n}.', { id: name(active.id), id2: place(active.id), n: ids.length }),
    onDragOver: ({ active, over }) => (over ? tr('{id} is now in place {id2} of {n}.', { id: name(active.id), id2: place(over.id), n: ids.length }) : undefined),
    onDragEnd: ({ active, over }) => tr('Dropped {id} in place {id2}.', { id: name(active.id), id2: place(over?.id ?? active.id) }),
    onDragCancel: ({ active }) => tr('{id} is back where it was.', { id: name(active.id) }),
  }
  return (
    <DndContext id={id} sensors={useDragging()} collisionDetection={closestCenter} accessibility={{ announcements, screenReaderInstructions: howTo }} onDragEnd={({ active, over }) => over && active.id !== over.id && onMove(String(active.id), String(over.id))}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>{children}</SortableContext>
    </DndContext>
  )
}

export type RowGrip = { ref: Ref<HTMLTableRowElement>; style: CSSProperties; className?: string; handle: ReactNode }

/** Gives one row its handle and its place while it moves. */
export function ArrangedRow({ id, name, off, children }: { id: string; name: string; /** While the table is sorted some other way. */ off?: boolean; children: (grip: RowGrip) => ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled: off })
  return children({
    ref: setNodeRef,
    style: { transform: CSS.Translate.toString(transform && { ...transform, x: 0 }), transition },
    className: isDragging ? 'relative z-10 bg-panel shadow-pop' : undefined,
    handle: (
      <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} disabled={off} aria-label={tr('Move {name}', { name })} className={cx('-my-1 grid size-8 touch-none place-items-center rounded-lg text-ink-3', off ? 'opacity-40' : 'cursor-grab hover:bg-fill hover:text-ink active:cursor-grabbing')}><DotsSixVerticalIcon aria-hidden weight="bold" className="size-4.5" /></button>
    ),
  })
}
