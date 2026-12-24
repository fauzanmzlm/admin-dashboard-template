import type { Editor } from '@tiptap/react'
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { noteLook } from './notes'

export type Item = { id: string; /** Where its words start, or nothing when they are gone. */ pos?: number; name: string; note: ReactNode }
const gap = 10

/** Notes in a column, each as near to its words as the others allow. The active one gets its exact place. */
export function Side({ editor, items, active, onActive }: { editor: Editor; items: Item[]; active?: string; onActive: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [tops, setTops] = useState<number[]>([])
  const place = useRef(() => {})
  place.current = () => {
    const column = box.current
    if (!column || !column.offsetParent || editor.isDestroyed) return
    const cards = [...column.children] as HTMLElement[]
    const start = column.getBoundingClientRect().top
    const wish = items.map((item) => {
      if (item.pos === undefined) return Number.MAX_SAFE_INTEGER
      try { return editor.view.coordsAtPos(Math.min(item.pos + 1, editor.state.doc.content.size)).top - start - 14 } catch { return 0 }
    })
    const height = (i: number) => (cards[i]?.offsetHeight ?? 0) + gap
    const next = wish.map((y) => Math.max(0, y))
    const at = Math.max(0, items.findIndex((i) => i.id === active))
    for (let i = at - 1; i >= 0; i--) next[i] = Math.min(next[i] ?? 0, (next[i + 1] ?? 0) - height(i))
    let free = 0
    for (let i = 0; i < next.length; i++) {
      next[i] = Math.round(wish[i] === Number.MAX_SAFE_INTEGER ? free : Math.max(next[i] ?? 0, free))
      free = (next[i] ?? 0) + height(i)
    }
    column.style.minHeight = `${free}px`
    setTops((old) => (old.length === next.length && old.every((y, i) => y === next[i]) ? old : next))
  }
  useLayoutEffect(() => place.current())
  useLayoutEffect(() => {
    const watch = new ResizeObserver(() => place.current())
    watch.observe(editor.view.dom)
    for (const card of box.current?.children ?? []) watch.observe(card)
    return () => watch.disconnect()
  }, [editor, items.length])
  return (
    <div ref={box} className="relative">
      {items.map((item, i) => <Note key={item.id} item={item} active={item.id === active} onActive={onActive} className="absolute inset-x-0 transition-[top,box-shadow] duration-200" top={tops[i] ?? 0} />)}
    </div>
  )
}

export function Note({ item, active, onActive, className, top }: { item: Item; active: boolean; onActive: (id: string) => void; className?: string; top?: number }) {
  return (
    <article
      data-note={item.id}
      aria-label={item.name}
      aria-current={active || undefined}
      tabIndex={0}
      onClick={() => active || onActive(item.id)}
      onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) onActive(item.id) }}
      style={top === undefined ? undefined : { top }}
      className={cx(noteLook(active), className)}
    >
      {item.note}
    </article>
  )
}
