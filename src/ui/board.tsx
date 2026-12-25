import { type Announcements, closestCorners, DndContext, type DragOverEvent, DragOverlay, useDroppable } from '@dnd-kit/core'
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { type ReactNode, useId, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { howTo, useDragging } from './sortable'

export type BoardCard = { id: string; name: string; column: string }
type Column = {
  id: string
  name: string
  /** The most cards that should be here at once. */
  most?: number
}
type Props<T extends BoardCard> = {
  label: string
  columns: Column[]
  cards: T[]
  onChange: (cards: T[]) => void
  children: (card: T) => ReactNode
  /** Opens a card, by pressing it or with Enter. */
  onOpen?: (card: T) => void
  /** Someone let go of a card in another column. `before` holds all cards as they were. */
  onMoved?: (card: T, before: T[]) => void
  /** Keeps cards where they are, for people who may only look. */
  still?: boolean
  /** Sits at the end of a column's title, such as an add button. */
  aside?: (column: Column) => ReactNode
}

/** Columns of cards. Drag them, or use space and the arrow keys. */
export function Board<T extends BoardCard>({ label, columns, cards, onChange, children, onOpen, onMoved, still, aside }: Props<T>) {
  const [held, setHeld] = useState<{ id: string; before: T[] }>()
  const id = useId()
  const find = (key?: string | number) => cards.find((c) => c.id === key)
  const columnOf = (key?: string | number) => find(key)?.column ?? columns.find((c) => c.id === key)?.id
  const nameOf = (key?: string | number) => columns.find((c) => c.id === columnOf(key))?.name

  const over = ({ active, over: to }: DragOverEvent) => {
    const column = columnOf(to?.id)
    if (!to || !column || active.id === to.id) return
    const from = cards.findIndex((c) => c.id === active.id)
    const card = cards[from]
    if (!card) return
    const target = cards.findIndex((c) => c.id === to.id)
    // Dropping on an empty part of a column puts the card last.
    const place = target < 0 ? cards.length - 1 : target
    if (card.column === column && target < 0) return
    onChange(arrayMove(cards.map((c) => (c.id === card.id ? { ...c, column } : c)), from, place))
  }
  const say: Announcements = {
    onDragStart: ({ active }) => tr('Picked up {name} from {id}.', { name: find(active.id)?.name, id: nameOf(active.id) }),
    onDragOver: ({ active, over: to }) => (to ? tr('{name} is over {id}.', { name: find(active.id)?.name, id: nameOf(to.id) }) : undefined),
    onDragEnd: ({ active }) => tr('Dropped {name} in {id}.', { name: find(active.id)?.name, id: nameOf(active.id) }),
    onDragCancel: ({ active }) => tr('{name} is back where it was.', { name: find(active.id)?.name }),
  }
  const card = find(held?.id)
  const end = () => {
    const from = held?.before.find((c) => c.id === held.id)
    if (held && card && from && from.column !== card.column) onMoved?.(card, held.before)
    setHeld(undefined)
  }
  return (
    <DndContext id={id} sensors={useDragging(!!onOpen)} collisionDetection={closestCorners} accessibility={{ announcements: say, screenReaderInstructions: onOpen ? { draggable: tr('Press enter to open it. {draggable}', { draggable: howTo.draggable }) } : howTo }} onDragStart={({ active }) => setHeld({ id: String(active.id), before: cards })} onDragOver={over} onDragEnd={end} onDragCancel={() => { if (held) onChange(held.before); setHeld(undefined) }}>
      <div role="region" aria-label={label} tabIndex={0} className="relative flex w-full snap-x gap-4 overflow-x-auto pb-2 -outline-offset-2">
        {columns.map((column) => <Lane key={column.id} column={column} cards={cards.filter((c) => c.column === column.id)} aside={aside?.(column)} held={held?.id} onOpen={onOpen} still={still}>{children}</Lane>)}
      </div>
      <DragOverlay dropAnimation={null}>{card && <div className="cursor-grabbing rounded-xl bg-pop p-3.5 shadow-pop">{children(card)}</div>}</DragOverlay>
    </DndContext>
  )
}

function Lane<T extends BoardCard>({ column, cards, aside, held, onOpen, still, children }: { column: Column; cards: T[]; aside?: ReactNode; held?: string; onOpen?: (card: T) => void; still?: boolean; children: (card: T) => ReactNode }) {
  const { setNodeRef } = useDroppable({ id: column.id })
  const full = column.most !== undefined && cards.length > column.most
  return (
    <section aria-label={column.name} className="flex w-68 shrink-0 snap-start flex-col rounded-xl bg-side p-2 lg:w-auto lg:min-w-56 lg:flex-1">
      <div className="flex h-9 items-center gap-2 px-2">
        <h3 className="font-[560]">{column.name}</h3>
        <span className={cx('flex-1 text-[0.8125rem]', full ? 'text-bad' : 'text-ink-2')}>{column.most ? tr('{n} of {most}', { n: cards.length, most: column.most }) : cards.length}{full && tr(', too many')}</span>
        {aside}
      </div>
      <SortableContext items={cards} strategy={verticalListSortingStrategy}>
        <ul ref={setNodeRef} className="mt-1 grid min-h-24 flex-1 content-start gap-2">{cards.map((c) => <Item key={c.id} card={c} held={held === c.id} still={still} open={onOpen && (() => onOpen(c))}>{children(c)}</Item>)}</ul>
      </SortableContext>
    </section>
  )
}

function Item({ card, held, open, still, children }: { card: BoardCard; held: boolean; open?: () => void; still?: boolean; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: card.id, disabled: still })
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }}>
      <div
        {...attributes}
        {...listeners}
        aria-disabled={undefined}
        aria-describedby={still ? undefined : attributes['aria-describedby']}
        aria-roledescription={still ? undefined : attributes['aria-roledescription']}
        onClick={open}
        onKeyDown={(e) => {
          if (open && !held && e.key === 'Enter') open()
          else listeners?.onKeyDown?.(e)
        }}
        className={cx(still ? (open ? 'cursor-pointer' : '') : 'cursor-grab touch-manipulation', 'rounded-xl bg-panel p-3.5 ring-1 ring-line', open && 'hover:ring-edge', held && 'opacity-35')}
      >
        {children}
      </div>
    </li>
  )
}
