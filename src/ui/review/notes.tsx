import { ArrowCounterClockwiseIcon, CheckIcon, DotsThreeIcon, PencilSimpleIcon, TrashIcon, XIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import type { Change } from '@/lib/review/list'
import { type Reply, type Reviewer, type Thread, when } from '@/lib/review/types'
import { Avatar } from '../avatar'
import { Button } from '../button'
import { Menu } from '../menu'
import { MentionField } from '../mention-field'

/** What the notes beside the text can ask for. */
export type Acts = {
  people: Reviewer[]
  me: Reviewer
  now: () => Date
  decide: (accept: boolean, change: Change) => void
  reply: (id: string, text: string) => void
  edit: (thread: string, reply: string | undefined, text: string) => void
  remove: (thread: string, reply?: string) => void
  resolve: (id: string, done: boolean) => void
}

const short = (text: string) => (text.length > 90 ? `${text.slice(0, 88).trimEnd()}…` : text)

/** What a change does, in words. */
export function sentence(c: Change): ReactNode {
  const added = c.added.trim()
  const removed = c.removed.trim()
  const block = c.notes.find((n) => n.startsWith('New '))
  const more = c.notes.filter((n) => n !== block || removed).map((n) => <span key={n} className="mt-0.5 block text-[0.8125rem] text-ink-2">{n}</span>)
  if (added && removed) return <>{tr('Replaced')} <del className="text-ink-2">{short(removed)}</del> {tr('with')} <strong className="font-[560]">{short(added)}</strong>{more}</>
  if (added) return <>{block ? `${block}:` : tr('Added')} <strong className="font-[560]">{short(added)}</strong>{more}</>
  if (removed) return <>{tr('Took out')} <del className="text-ink-2">{short(removed)}</del>{more}</>
  if (c.notes.length) return c.notes.join(', ')
  return c.added ? tr('Added a space') : tr('Took out a space')
}

function Writer({ label, start = '', button, people, focus, onSave, onCancel }: { label: string; start?: string; button: string; people: Reviewer[]; focus?: boolean; onSave: (text: string) => void; onCancel?: () => void }) {
  const [text, setText] = useState(start)
  const box = useRef<HTMLFormElement>(null)
  useEffect(() => { if (focus) box.current?.querySelector('textarea')?.focus({ preventScroll: true }) }, [focus])
  const save = () => {
    if (!text.trim()) return
    onSave(text.trim())
    setText('')
  }
  return (
    <form
      ref={box}
      className="mt-2.5 grid gap-2"
      onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); save() }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); save() }
        if (e.key === 'Escape' && !e.defaultPrevented) onCancel?.()
      }}
    >
      <MentionField label={label} hint="" people={people} value={text} onChange={setText} placeholder={tr('Type @ to name someone')} />
      {(text.trim() || onCancel) && (
        <div className="flex justify-end gap-1.5">
          {onCancel && <Button look="quiet" size="small" onClick={onCancel}>{tr('Cancel')}</Button>}
          <Button size="small" type="submit" disabled={!text.trim()}>{button}</Button>
        </div>
      )}
    </form>
  )
}

function Words({ text, people }: { text: string; people: Reviewer[] }) {
  const names = people.map((p) => p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  return <p className="mt-1 [overflow-wrap:anywhere] whitespace-pre-wrap">{text.split(new RegExp(`(@(?:${names}))`, 'u')).map((part, i) => (i % 2 ? <strong key={i} className="font-[560]">{part}</strong> : part))}</p>
}

function Said({ of, thread, acts }: { of: Reply; thread: string; acts: Acts }) {
  const [editing, setEditing] = useState(false)
  const reply = of.id === thread ? undefined : of.id
  return (
    <div>
      <div className="flex items-center gap-2">
        <Avatar name={of.who} size="small" decorative />
        <p className="min-w-0 flex-1 leading-tight"><span className="block truncate font-[560]">{of.who}</span><span className="text-[0.8125rem] text-ink-2">{when(of.at, acts.now())}</span></p>
        {of.who === acts.me.name && !editing && (
          <Menu
            align="end"
            trigger={<Button look="quiet" size="small" icon aria-label={tr('Actions for your {x}', { x: reply ? tr('reply') : tr('comment') })}><DotsThreeIcon weight="bold" /></Button>}
            entries={[{ label: tr('Change'), icon: <PencilSimpleIcon />, run: () => setEditing(true) }, { label: 'Delete', icon: <TrashIcon />, danger: true, run: () => acts.remove(thread, reply) }]}
          />
        )}
      </div>
      {editing
        ? <Writer label={tr('Change your {x}', { x: reply ? tr('reply') : tr('comment') })} start={of.text} button={tr('Save')} people={acts.people} focus onCancel={() => setEditing(false)} onSave={(text) => { acts.edit(thread, reply, text); setEditing(false) }} />
        : <Words text={of.text} people={acts.people} />}
    </div>
  )
}

export function Replies({ thread, acts, active }: { thread?: Thread; acts: Acts; active: boolean }) {
  if (!thread?.replies.length) return null
  if (!active) return <p className="mt-2 text-[0.8125rem] text-ink-2">{thread.replies.length} {thread.replies.length === 1 ? tr('reply') : tr('replies')}</p>
  return <div className="mt-3 grid gap-3 border-t border-line pt-3">{thread.replies.map((r) => <Said key={r.id} of={r} thread={thread.id} acts={acts} />)}</div>
}

export const noteLook = (active: boolean) => cx('rounded-xl bg-panel p-3.5 text-start ring-1 transition-shadow [&_:is(button,textarea)]:scroll-mt-32', active ? 'shadow-pop ring-edge/70' : 'ring-line hover:ring-edge/70')

export function ChangeNote({ change, thread, active, acts }: { change: Change; thread?: Thread; active: boolean; acts: Acts }) {
  const mine = change.who === acts.me.name
  const can = acts.me.can === 'edit'
  return (
    <>
      <div className="flex items-center gap-2">
        <Avatar name={change.who} size="small" decorative />
        <p className="min-w-0 flex-1 leading-tight"><span className="block truncate font-[560]">{change.who}</span><span className="text-[0.8125rem] text-ink-2">{when(change.at, acts.now())}</span></p>
        {can && <Button look="quiet" size="small" icon aria-label={tr('Accept the change by {who}', { who: change.who })} title={tr('Accept')} onClick={() => acts.decide(true, change)}><CheckIcon weight="bold" className="text-good" /></Button>}
        {can && <Button look="quiet" size="small" icon aria-label={tr('Reject the change by {who}', { who: change.who })} title={tr('Reject')} onClick={() => acts.decide(false, change)}><XIcon weight="bold" className="text-bad" /></Button>}
        {!can && mine && <Button look="quiet" size="small" onClick={() => acts.decide(false, change)}>{tr('Take back')}</Button>}
      </div>
      <p className="mt-2 [overflow-wrap:anywhere]">{sentence(change)}</p>
      <Replies {...{ thread, acts, active }} />
      {active && <Writer label={tr('Reply')} button={tr('Reply')} people={acts.people} onSave={(text) => acts.reply(change.id, text)} />}
    </>
  )
}

export function CommentNote({ thread, active, acts, onSave, onCancel }: { thread: Thread; active: boolean; acts: Acts; /** Set while the comment is still being written. */ onSave?: (text: string) => void; onCancel?: () => void }) {
  if (onSave)
    return (
      <>
        <p className="truncate text-[0.8125rem] text-ink-2">{thread.quote}</p>
        <Writer label={tr('Comment')} button={tr('Comment')} people={acts.people} focus onSave={onSave} onCancel={onCancel} />
      </>
    )
  return (
    <>
      <Said of={thread} thread={thread.id} acts={acts} />
      <Replies {...{ thread, acts, active: active || !!thread.resolved }} />
      {thread.resolved ? (
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[0.8125rem] text-ink-2">
          <span>{tr('Resolved by {who}', { who: thread.resolved.who })}</span>
          <Button look="quiet" size="small" onClick={() => acts.resolve(thread.id, false)}><ArrowCounterClockwiseIcon aria-hidden className="rtl:-scale-x-100" />{tr('Open again')}</Button>
        </div>
      ) : (
        active && (
          <>
            <Writer label={tr('Reply')} button={tr('Reply')} people={acts.people} onSave={(text) => acts.reply(thread.id, text)} />
            <Button look="quiet" size="small" className="-ms-2.5 mt-1" onClick={() => acts.resolve(thread.id, true)}><CheckIcon aria-hidden />{tr('Resolve')}</Button>
          </>
        )
      )}
    </>
  )
}
