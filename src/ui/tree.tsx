import { CaretRightIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type ReactNode, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { useSettings } from '@/lib/settings'

export type Branch = { id: string; name: string; icon?: ReactNode; aside?: ReactNode; children?: Branch[] }
type Row = { branch: Branch; depth: number; parent?: string; at: number; of: number }

const flat = (branches: Branch[], open: Set<string>, depth = 0, parent?: string): Row[] =>
  branches.flatMap((branch, i) => [{ branch, depth, parent, at: i + 1, of: branches.length }, ...(branch.children && open.has(branch.id) ? flat(branch.children, open, depth + 1, branch.id) : [])])

type Props = {
  label: string
  branches: Branch[]
  /** Which ones start open. */
  startOpen?: string[]
  picked?: string
  onPick?: (branch: Branch) => void
  /** For menus. A name opens its page, and only the small arrow folds. */
  asMenu?: boolean
  /** Lights up a branch while something is dragged over it. Rows carry `data-drop`, so FileGrid can drop on them. */
  over?: string
}

/** Folders in folders. Arrow keys move, open and close, and typing a letter jumps to a name. */
export function Tree({ label, branches, startOpen = [], picked, onPick, asMenu, over }: Props) {
  const [open, setOpen] = useState(() => new Set(startOpen))
  const [focus, setFocus] = useState(picked ?? branches[0]?.id)
  const [{ dir }] = useSettings()
  const list = useRef<HTMLDivElement>(null)
  const rows = flat(branches, open)
  const here = rows.some((r) => r.branch.id === focus) ? focus : rows[0]?.branch.id

  const move = (id?: string) => {
    if (!id) return
    setFocus(id)
    list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus()
  }
  const toggle = (id: string, to = !open.has(id)) =>
    setOpen((old) => {
      const next = new Set(old)
      if (to) next.add(id)
      else next.delete(id)
      return next
    })
  const choose = (branch: Branch) => {
    if (branch.children) toggle(branch.id, asMenu || undefined)
    onPick?.(branch)
  }
  const press = (e: KeyboardEvent, row: Row, i: number) => {
    const { branch, parent } = row
    const isOpen = open.has(branch.id)
    const inward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const outward = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    if (e.key === 'ArrowDown') move(rows[i + 1]?.branch.id)
    else if (e.key === 'ArrowUp') move(rows[i - 1]?.branch.id)
    else if (e.key === 'Home') move(rows[0]?.branch.id)
    else if (e.key === 'End') move(rows.at(-1)?.branch.id)
    else if (e.key === inward) {
      if (branch.children && !isOpen) toggle(branch.id, true)
      else if (branch.children) move(branch.children[0]?.id)
    } else if (e.key === outward) {
      if (branch.children && isOpen) toggle(branch.id, false)
      else move(parent)
    } else if (e.key === 'Enter' || e.key === ' ') {
      choose(branch)
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      const next = [...rows.slice(i + 1), ...rows.slice(0, i)].find((r) => r.branch.name.toLowerCase().startsWith(e.key.toLowerCase()))
      if (!next) return
      move(next.branch.id)
    } else return
    e.preventDefault()
  }
  return (
    <div ref={list} role="tree" aria-label={label} className="w-full">
      {rows.map((row, i) => {
        const { branch, depth } = row
        return (
          <div
            key={branch.id}
            data-id={branch.id}
            role="treeitem"
            aria-level={depth + 1}
            aria-posinset={row.at}
            aria-setsize={row.of}
            aria-expanded={branch.children ? open.has(branch.id) : undefined}
            aria-selected={branch.id === picked}
            tabIndex={branch.id === here ? 0 : -1}
            onFocus={() => setFocus(branch.id)}
            onKeyDown={(e) => press(e, row, i)}
            onClick={(e) => (asMenu && branch.children && (e.target as Element).closest('[data-fold]') ? toggle(branch.id) : choose(branch))}
            data-drop={branch.id}
            style={{ paddingInlineStart: `${0.5 + depth * 1.25}rem` }}
            className={cx('flex h-9 cursor-default items-center gap-2 rounded-lg pe-2.5 -outline-offset-2 select-none [&_svg]:size-4 [&_svg]:shrink-0', branch.id === over ? 'bg-fill-strong ring-2 ring-act ring-inset' : branch.id === picked ? 'bg-fill font-[560]' : 'hover:bg-side')}
          >
            <span data-fold className="-m-1.5 p-1.5"><CaretRightIcon aria-hidden className={cx('text-ink-3 transition-transform duration-150', !branch.children && 'invisible', open.has(branch.id) ? 'rotate-90' : 'rtl:rotate-180')} /></span>
            {branch.icon}
            <span className="min-w-0 flex-1 truncate">{branch.name}</span>
            {branch.aside && <span className="text-[0.8125rem] font-[450] text-ink-2">{branch.aside}</span>}
          </div>
        )
      })}
    </div>
  )
}
