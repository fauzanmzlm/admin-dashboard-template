import { CheckIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type MouseEvent, type PointerEvent as Press, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '@/lib/cx'
import { useSettings } from '@/lib/settings'
import { type MenuEntry, RightClickMenu } from './menu'

type Item = { id: string; name: string }
type Props<T extends Item> = {
  label: string
  /** One group without a name is a plain list. */
  groups: { name?: string; items: T[] }[]
  view: 'grid' | 'list'
  /** Draws one item. */
  show: (item: T) => ReactNode
  picked: ReadonlySet<string>
  onPick: (ids: Set<string>) => void
  /** Double click, Enter, or a tap. */
  onOpen: (item: T) => void
  /** Space. */
  onPeek?: (item: T) => void
  /** F2. */
  onRename?: (item: T) => void
  /** Delete, or Command and Backspace on a Mac. */
  onRemove?: () => void
  /** The right-click menu for what is picked, or for the empty space when nothing is. */
  entries: MenuEntry[]
  /** Anything on the page with a `data-drop` id can take a drop. Leave these out to turn dragging off. */
  canDrop?: (ids: string[], to: string) => boolean
  onDrop?: (ids: string[], to: string) => void
  /** Which place is under the pointer, so the page can light it up. */
  onOver?: (id?: string) => void
  over?: string
  /** Marks items that can take a drop. */
  isPlace?: (item: T) => boolean
  children?: ReactNode
}
type Box = { x: number; y: number; w: number; h: number }

/** Files people can pick one by one, by range or by drawing a box, and drag onto a folder. */
export function FileGrid<T extends Item>({ label, groups, view, show, picked, onPick, onOpen, onPeek, onRename, onRemove, entries, canDrop, onDrop, onOver, over, isPlace, children }: Props<T>) {
  const [{ dir }] = useSettings()
  const items = groups.flatMap((g) => g.items)
  const [focus, setFocus] = useState<string>()
  const [box, setBox] = useState<Box>()
  const [drag, setDrag] = useState<{ x: number; y: number; ids: string[] }>()
  const scroller = useRef<HTMLDivElement>(null)
  const anchor = useRef<string>(undefined)
  const pressed = useRef<string>(undefined)
  const touch = useRef(false)
  const skipClick = useRef(false)
  const last = useRef<{ id: string; at: number }>(undefined)
  const stop = useRef<AbortController>(undefined)
  const here = items.some((i) => i.id === focus) ? focus : items[0]?.id
  const nodes = () => [...(scroller.current?.querySelectorAll<HTMLElement>('[data-item]') ?? [])]
  const node = (id?: string) => nodes().find((n) => n.dataset.item === id)

  useEffect(() => () => stop.current?.abort(), [])
  // When the focused item goes away, the one that takes its place gets the focus.
  const ids = items.map((i) => i.id).join()
  useLayoutEffect(() => {
    const was = last.current
    if (!was || ids.split(',').includes(was.id) || document.activeElement !== document.body) return
    const all = nodes()
    all[Math.min(was.at, all.length - 1)]?.focus()
  }, [ids])

  const range = (to: string) => {
    const a = items.findIndex((i) => i.id === (anchor.current ?? to))
    const b = items.findIndex((i) => i.id === to)
    return new Set(items.slice(Math.min(a < 0 ? b : a, b), Math.max(a, b) + 1).map((i) => i.id))
  }
  const toggle = (id: string) => {
    const next = new Set(picked)
    if (!next.delete(id)) next.add(id)
    anchor.current = id
    onPick(next)
  }

  const press = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement
    const item = items.find((i) => i.id === target.dataset.item)
    if (!item) return
    const go = (id?: string) => {
      if (!id) return
      node(id)?.focus()
      if (e.shiftKey) onPick(range(id))
      else if (!e.ctrlKey && !e.metaKey) {
        anchor.current = id
        onPick(new Set([id]))
      }
    }
    const at = items.indexOf(item)
    const command = e.ctrlKey || e.metaKey
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') go(items[at + ((e.key === 'ArrowRight') === (dir === 'ltr') ? 1 : -1)]?.id)
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      // Finds the nearest one in the next row, also across groups.
      const down = e.key === 'ArrowDown'
      const r = target.getBoundingClientRect()
      const rest = nodes().map((n) => ({ id: n.dataset.item, r: n.getBoundingClientRect() })).filter((n) => (down ? n.r.top >= r.bottom - 1 : n.r.bottom <= r.top + 1))
      const row = down ? Math.min(...rest.map((n) => n.r.top)) : Math.max(...rest.map((n) => n.r.top))
      go(rest.filter((n) => Math.abs(n.r.top - row) < 2).sort((a, b) => Math.abs(a.r.x - r.x) - Math.abs(b.r.x - r.x))[0]?.id)
    } else if (e.key === 'Home') go(items[0]?.id)
    else if (e.key === 'End') go(items.at(-1)?.id)
    else if (e.key === 'Enter') onOpen(item)
    else if (e.key === ' ') {
      if (command) toggle(item.id)
      else onPeek?.(item)
    } else if (command && e.key.toLowerCase() === 'a') onPick(new Set(items.map((i) => i.id)))
    else if (e.key === 'Escape') {
      if (!picked.size) return
      onPick(new Set())
    } else if (e.key === 'F2') onRename?.(item)
    else if (e.key === 'Delete' || (e.metaKey && e.key === 'Backspace')) {
      if (picked.size) onRemove?.()
    } else if (e.key.length === 1 && !command && !e.altKey) {
      go([...items.slice(at + 1), ...items.slice(0, at)].find((i) => i.name.toLowerCase().startsWith(e.key.toLowerCase()))?.id)
    } else return
    e.preventDefault()
  }

  const click = (e: MouseEvent) => {
    if (skipClick.current) return
    const target = e.target as HTMLElement
    if (target.closest('input')) return
    const item = items.find((i) => i.id === target.closest<HTMLElement>('[data-item]')?.dataset.item)
    if (!item) {
      if (!e.shiftKey && !e.ctrlKey && !e.metaKey && scroller.current?.contains(target)) onPick(new Set())
      return
    }
    if (target.closest('[data-check]') || (touch.current && picked.size)) toggle(item.id)
    // A screen reader's click has no pointer, and means open.
    else if (touch.current || e.detail === 0) onOpen(item)
    else if (e.shiftKey) onPick(range(item.id))
    else if (e.ctrlKey || e.metaKey) toggle(item.id)
    else {
      anchor.current = item.id
      onPick(new Set([item.id]))
    }
  }

  const down = (e: Press) => {
    const area = scroller.current
    const target = e.target as HTMLElement
    const id = target.closest<HTMLElement>('[data-item]')?.dataset.item
    pressed.current = id
    touch.current = e.pointerType !== 'mouse'
    if (!area?.contains(target) || touch.current || e.button !== 0 || target.closest('input, [data-check]')) return
    const frame = area.getBoundingClientRect()
    // A press on the scroll bar.
    if (target === area && (e.clientX - frame.left > area.clientWidth || (dir === 'rtl' && e.clientX - frame.left < frame.width - area.clientWidth))) return
    if (id && !onDrop) return

    const from = { x: e.clientX, y: e.clientY }
    const start = { x: from.x - frame.left, y: from.y - frame.top + area.scrollTop }
    const keep = e.ctrlKey || e.metaKey || e.shiftKey ? picked : new Set<string>()
    const moving = id && !picked.has(id) ? [id] : [...picked]
    let going = false
    let to: string | undefined
    stop.current?.abort()
    const end = new AbortController()
    stop.current = end
    const finish = () => {
      end.abort()
      setBox(undefined)
      setDrag(undefined)
      onOver?.()
      if (!going) return
      // The click that follows a drag is not a real click.
      skipClick.current = true
      setTimeout(() => { skipClick.current = false })
    }
    const on = { signal: end.signal }
    window.addEventListener('pointermove', (m) => {
      if (!going && Math.hypot(m.clientX - from.x, m.clientY - from.y) < 6) return
      if (!going && id) onPick(new Set(moving))
      going = true
      if (m.clientY > frame.bottom - 40) area.scrollTop += 12
      else if (m.clientY < frame.top + 40) area.scrollTop -= 12
      if (id) {
        setDrag({ x: m.clientX, y: m.clientY, ids: moving })
        const place = document.elementFromPoint(m.clientX, m.clientY)?.closest<HTMLElement>('[data-drop]')?.dataset.drop
        to = place && canDrop?.(moving, place) ? place : undefined
        onOver?.(to)
        return
      }
      const x = Math.max(0, Math.min(m.clientX - frame.left, area.clientWidth))
      const y = Math.max(0, Math.min(m.clientY - frame.top + area.scrollTop, area.scrollHeight))
      const drawn = { x: Math.min(x, start.x), y: Math.min(y, start.y), w: Math.abs(x - start.x), h: Math.abs(y - start.y) }
      setBox(drawn)
      const hit = nodes().filter((n) => {
        const r = n.getBoundingClientRect()
        const left = r.left - frame.left
        const top = r.top - frame.top + area.scrollTop
        return left < drawn.x + drawn.w && left + r.width > drawn.x && top < drawn.y + drawn.h && top + r.height > drawn.y
      })
      onPick(new Set([...keep, ...hit.map((n) => n.dataset.item ?? '')]))
    }, on)
    window.addEventListener('pointerup', () => {
      finish()
      if (id && to) onDrop?.(moving, to)
    }, on)
    window.addEventListener('pointercancel', finish, on)
    window.addEventListener('keydown', (k) => k.key === 'Escape' && finish(), on)
  }

  const name = drag && (drag.ids.length === 1 ? items.find((i) => i.id === drag.ids[0])?.name : `${drag.ids.length} items`)
  return (
    <RightClickMenu
      entries={entries}
      className="flex min-h-0 flex-1 flex-col"
      onOpen={() => {
        const id = pressed.current
        // A long press on a phone ends in a click, which should not open the file.
        skipClick.current = touch.current
        setTimeout(() => { skipClick.current = false }, 700)
        if (!id) onPick(new Set())
        else if (!picked.has(id)) onPick(new Set([id]))
      }}
    >
      <div
        ref={scroller}
        onPointerDown={down}
        onContextMenuCapture={(e) => { pressed.current = (e.target as HTMLElement).closest<HTMLElement>('[data-item]')?.dataset.item }}
        onClick={click}
        onDoubleClick={(e) => {
          const target = e.target as HTMLElement
          const item = items.find((i) => i.id === target.closest<HTMLElement>('[data-item]')?.dataset.item)
          if (item && !touch.current && !target.closest('input, [data-check]')) onOpen(item)
        }}
        className="relative min-h-0 flex-1 overflow-y-auto p-1 pb-8 select-none"
      >
        {items.length > 0 && (
          <div role="listbox" aria-label={label} aria-multiselectable onKeyDown={press} onFocus={(e) => {
            const id = (e.target as HTMLElement).dataset.item
            if (!id) return
            setFocus(id)
            last.current = { id, at: items.findIndex((i) => i.id === id) }
          }} className="grid gap-6">
            {groups.filter((g) => g.items.length).map((g, i) => (
              <div key={g.name ?? i} role="group" aria-label={g.name ?? label}>
                {g.name && <div aria-hidden className="mb-2 px-1 text-[0.8125rem] font-[560] text-ink-2">{g.name}</div>}
                <div role="presentation" className={view === 'grid' ? 'grid grid-cols-[repeat(auto-fill,minmax(8.75rem,1fr))] gap-2 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]' : 'grid'}>
                  {g.items.map((item) => {
                    const on = picked.has(item.id)
                    return (
                      <div
                        key={item.id}
                        role="option"
                        aria-selected={on}
                        tabIndex={item.id === here ? 0 : -1}
                        data-item={item.id}
                        data-drop={isPlace?.(item) ? item.id : undefined}
                        className={cx('group/item relative min-w-0 cursor-default rounded-xl -outline-offset-2 [-webkit-touch-callout:none]', view === 'grid' ? 'p-2' : 'flex min-h-12 items-center gap-3 py-1.5 ps-10 pe-3', over === item.id ? 'bg-fill-strong ring-2 ring-act ring-inset' : on ? 'bg-fill-strong' : 'hover:bg-fill', drag?.ids.includes(item.id) && 'opacity-45')}
                      >
                        {/* Keyboards and screen readers use the option itself. */}
                        <span aria-hidden data-check className={cx('absolute z-1 grid place-items-center', view === 'grid' ? 'start-1.5 top-1.5 size-9' : 'start-0.5 top-1/2 size-9 -translate-y-1/2', !on && !picked.size && 'pointer-fine:opacity-0 pointer-fine:group-hover/item:opacity-100')}>
                          <span className={cx('grid size-5 place-items-center rounded-full ring-1 ring-inset', on ? 'bg-act text-on-act ring-act' : 'bg-panel ring-edge')}>{on && <CheckIcon size={12} weight="bold" />}</span>
                        </span>
                        {show(item)}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
        {children}
        {box && <i aria-hidden className="pointer-events-none absolute z-2 rounded-sm bg-focus/10 ring-1 ring-focus" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />}
      </div>
      {drag && createPortal(<div aria-hidden className="pointer-events-none fixed top-0 left-0 z-50 max-w-60 truncate rounded-lg bg-act px-3 py-1.5 text-on-act shadow-pop" style={{ transform: `translate(${drag.x + 12}px, ${drag.y + 12}px)` }}>{name}</div>, document.body)}
    </RightClickMenu>
  )
}
