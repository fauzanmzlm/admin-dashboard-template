import { Dialog } from '@base-ui/react/dialog'
import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

export type Command = {
  label: string
  /** Commands with the same group sit together. */
  group: string
  icon?: ReactNode
  /** Other words people may type. */
  words?: string
  /** A short note at the end, such as a shortcut. */
  hint?: ReactNode
  run: () => void
}

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Every word must match. Names that start with the search come first. */
export function findCommands(commands: Command[], typed: string) {
  const words = plain(typed).split(/\s+/).filter(Boolean)
  if (!words.length) return commands
  const first = words[0] ?? ''
  return commands
    .filter((c) => words.every((w) => plain(`${c.label} ${c.group} ${c.words ?? ''}`).includes(w)))
    .map((c, i) => ({ c, i, rank: plain(c.label).startsWith(first) ? 0 : plain(c.label).includes(first) ? 1 : 2 }))
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .map(({ c }) => c)
}

type Props = { open: boolean; onOpenChange: (open: boolean) => void; commands: Command[]; label?: string; placeholder?: string }

/** Search for anything and press Enter. */
export function CommandPalette({ open, onOpenChange, commands, label = tr('Search'), placeholder = tr('Search for a page or an action') }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/35 transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/60" />
        <Dialog.Popup aria-label={label} className="fixed inset-x-3 top-[12vh] z-50 mx-auto max-w-xl overflow-hidden rounded-2xl bg-pop shadow-pop outline-none transition-opacity duration-100 data-ending-style:opacity-0 data-starting-style:opacity-0">
          <Finder commands={commands} label={label} placeholder={placeholder} done={() => onOpenChange(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function Finder({ commands, label, placeholder, done }: { commands: Command[]; label: string; placeholder: string; done: () => void }) {
  const [typed, setTyped] = useState('')
  const [at, setAt] = useState(0)
  const id = useId()
  const list = useRef<HTMLDivElement>(null)
  const found = findCommands(commands, typed).slice(0, 60)
  // Keeps each group together, in the order it first appears.
  const groups = [...Map.groupBy(found, (c) => c.group)]
  const order = groups.flatMap(([, items]) => items)

  const go = (next: number) => {
    const to = (next + order.length) % order.length
    setAt(to)
    list.current?.querySelector(`[data-at="${to}"]`)?.scrollIntoView({ block: 'nearest' })
  }
  const choose = (command?: Command) => {
    if (!command) return
    done()
    command.run()
  }
  const press = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing || !order.length) return
    if (e.key === 'ArrowDown') go(at + 1)
    else if (e.key === 'ArrowUp') go(at - 1)
    else if (e.key === 'Enter') choose(order[at])
    else return
    e.preventDefault()
  }
  return (
    <>
      <div className="flex items-center gap-3 border-b border-line px-4">
        <MagnifyingGlassIcon aria-hidden className="size-4.5 shrink-0 text-ink-3" />
        <input role="combobox" aria-expanded aria-controls={id} aria-label={label} aria-activedescendant={order[at] && `${id}-${at}`} autoComplete="off" spellCheck={false} placeholder={placeholder} value={typed} onChange={(e) => { setTyped(e.target.value); setAt(0) }} onKeyDown={press} className="h-13 min-w-0 flex-1 bg-transparent text-[0.9375rem] outline-none placeholder:text-ink-3 max-sm:text-base" />
        <kbd className="rounded-md px-1.5 py-0.5 text-xs text-ink-2 ring-1 ring-line">Esc</kbd>
      </div>
      <div ref={list} id={id} role="listbox" aria-label={tr('Results')} className="max-h-[min(24rem,56vh)] scroll-py-2 overflow-y-auto p-2">
        {groups.map(([group, items]) => (
          <div key={group} role="group" aria-label={group}>
            <p aria-hidden className="px-2.5 pt-2 pb-1 text-[0.8125rem] text-ink-3">{group}</p>
            {items.map((c) => {
              const i = order.indexOf(c)
              return (
                <div key={c.label} id={`${id}-${i}`} data-at={i} role="option" aria-selected={i === at} onPointerMove={() => i !== at && setAt(i)} onClick={() => choose(c)} className={cx('flex h-10 cursor-default items-center gap-3 rounded-lg px-2.5 [&_svg]:size-4.5 [&_svg]:shrink-0', i === at && 'bg-fill')}>
                  {c.icon}
                  <span className="min-w-0 flex-1 truncate">{c.label}</span>
                  {c.hint && <span className="text-[0.8125rem] text-ink-2">{c.hint}</span>}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <p role="status" className={order.length ? 'sr-only' : 'px-6 pt-2 pb-8 text-center text-ink-2'}>{order.length ? tr('{n} results', { n: order.length }) : tr('Nothing matches “{typed}”. Try fewer letters.', { typed })}</p>
    </>
  )
}
