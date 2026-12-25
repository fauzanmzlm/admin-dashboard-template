import { type Announcements, closestCenter, DndContext } from '@dnd-kit/core'
import { arrayMove, rectSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowClockwiseIcon, XIcon } from '@phosphor-icons/react'
import { type ReactNode, useId } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import type { Upload } from '@/lib/uploads'
import { FileKind } from './file-kind'
import { howTo, useDragging } from './sortable'

type Shared = { onTry: (item: Upload) => void; onRemove: (item: Upload) => void }
type Props = Shared & { items: Upload[]; onArrange: (items: Upload[]) => void; /** The square that adds more. */ children: ReactNode }

/** Square previews that people drag into order. The first one is the cover. */
export function PictureGrid({ items, onArrange, children, ...rest }: Props) {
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
    <DndContext id={id} sensors={useDragging()} collisionDetection={closestCenter} accessibility={{ announcements: say, screenReaderInstructions: howTo }} onDragEnd={({ active, over }) => over && active.id !== over.id && onArrange(arrayMove(items, at(active.id), at(over.id)))}>
      <SortableContext items={items} strategy={rectSortingStrategy}>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2.5">
          {items.map((item, i) => <Square key={item.id} item={item} cover={!i && items.length > 1} {...rest} />)}
          {children}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

const round = 'grid size-7 place-items-center rounded-full bg-panel ring-1 ring-line hover:bg-fill'

function Square({ item: i, cover, onTry, onRemove }: Shared & { item: Upload; cover: boolean }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: i.id })
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={cx('relative', isDragging && 'z-10')}>
      <button type="button" ref={setActivatorNodeRef} {...attributes} {...listeners} aria-label={tr('Move {name}{x}', { name: i.name, x: cover ? tr(', the cover') : '' })} className={cx('block aspect-square w-full cursor-grab touch-manipulation overflow-hidden rounded-xl ring-1 active:cursor-grabbing', i.error ? 'ring-2 ring-bad' : 'ring-line hover:ring-2 hover:ring-act', isDragging && 'shadow-pop')}>
        {i.picture
          ? <img src={i.picture} alt="" draggable={false} className={cx('size-full object-cover', i.state !== 'done' && 'opacity-50')} />
          : <span className="grid size-full place-content-center justify-items-center gap-1.5 bg-fill px-2 text-ink-2"><FileKind name={i.name} size={24} /><span className="w-full truncate text-xs">{i.name}</span></span>}
      </button>
      {i.state === 'going' && <span role="progressbar" aria-label={tr('Uploading {name}', { name: i.name })} aria-valuenow={i.done} className="pointer-events-none absolute inset-x-2 bottom-2 h-1.5 overflow-hidden rounded-full bg-panel ring-1 ring-line"><i className="block h-full bg-act transition-[width]" style={{ width: `${i.done}%` }} /></span>}
      {i.error && <p role="alert" className="mt-1 text-xs text-bad">{i.error}</p>}
      {cover && i.state === 'done' && <span aria-hidden className="pointer-events-none absolute start-1.5 bottom-1.5 rounded-md bg-panel px-1.5 py-0.5 text-xs font-[560]">{tr('Cover')}</span>}
      <span className="absolute end-1.5 top-1.5 flex gap-1">
        {i.state === 'failed' && <button type="button" aria-label={tr('Try {name} again', { name: i.name })} onClick={() => onTry(i)} className={round}><ArrowClockwiseIcon size={13} weight="bold" aria-hidden /></button>}
        <button type="button" aria-label={`${i.state === 'going' ? tr('Stop') : tr('Remove')} ${i.name}`} onClick={() => onRemove(i)} className={round}><XIcon size={12} weight="bold" aria-hidden /></button>
      </span>
    </li>
  )
}
