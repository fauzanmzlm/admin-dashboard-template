import { type Announcements, closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { DotsSixVerticalIcon } from '@phosphor-icons/react'
import { type ReactNode, useId } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

type Item = { id: string; name: string }
type Props<T extends Item> = { label: string; items: T[]; onChange: (items: T[]) => void; children: (item: T, at: number) => ReactNode }

/** `enter` leaves the Enter key for something else, such as opening a card. */
const space = { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Tab'] }
export const useDragging = (enter = false) => useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates, keyboardCodes: enter ? space : undefined }))
export const howTo = { draggable: tr('Press space to pick it up, the arrow keys to move it, and space again to drop it. Escape puts it back.') }

/** A list people can put in their own order, by dragging or with the keyboard. */
export function SortableList<T extends Item>({ label, items, onChange, children }: Props<T>) {
  const id = useId()
  const at = (key?: string | number) => items.findIndex((i) => i.id === key)
  const name = (key: string | number) => items[at(key)]?.name
  const say: Announcements = {
    onDragStart: ({ active }) => tr('Picked up {id}, place {id2} of {n}.', { id: name(active.id), id2: at(active.id) + 1, n: items.length }),
    onDragOver: ({ active, over }) => (over ? tr('{id} is now in place {id2} of {n}.', { id: name(active.id), id2: at(over.id) + 1, n: items.length }) : undefined),
    onDragEnd: ({ active, over }) => tr('Dropped {id} in place {id2}.', { id: name(active.id), id2: at(over?.id ?? active.id) + 1 }),
    onDragCancel: ({ active }) => tr('{id} is back where it was.', { id: name(active.id) }),
  }
  return (
    <DndContext id={id} sensors={useDragging()} collisionDetection={closestCenter} accessibility={{ announcements: say, screenReaderInstructions: howTo }} onDragEnd={({ active, over }) => over && active.id !== over.id && onChange(arrayMove(items, at(active.id), at(over.id)))}>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ul aria-label={label} className="grid w-full gap-2">{items.map((item, i) => <Row key={item.id} item={item}>{children(item, i)}</Row>)}</ul>
      </SortableContext>
    </DndContext>
  )
}

function Row({ item, children }: { item: Item; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })
  // Only up and down, so a row can't leave the list sideways.
  const style = { transform: CSS.Translate.toString(transform && { ...transform, x: 0 }), transition }
  return (
    <li ref={setNodeRef} style={style} className={cx('relative flex items-center gap-2 rounded-xl bg-panel py-2.5 ps-2 pe-4 ring-1 ring-line', isDragging && 'z-10 shadow-pop')}>
      <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={tr('Move {name}', { name: item.name })} className="grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-ink-3 hover:bg-fill hover:text-ink active:cursor-grabbing"><DotsSixVerticalIcon aria-hidden weight="bold" className="size-4.5" /></button>
      <div className="min-w-0 flex-1">{children}</div>
    </li>
  )
}
