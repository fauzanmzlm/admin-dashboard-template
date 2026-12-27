import { CaretDownIcon, CaretUpIcon, ChatCenteredTextIcon, CheckIcon, ChecksIcon, ClockCounterClockwiseIcon, EyeIcon, PencilSimpleIcon, PencilSimpleLineIcon, XIcon } from '@phosphor-icons/react'
import { closeHistory } from '@tiptap/pm/history'
import type { Node } from '@tiptap/pm/model'
import { TextSelection } from '@tiptap/pm/state'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { reviewExtensions } from '@/lib/review/extensions'
import { Find } from '@/lib/review/find'
import { type Change, commentPlaces, listChanges } from '@/lib/review/list'
import { changesOf, newId } from '@/lib/review/marks'
import { readDocument } from '@/lib/review/read'
import { losesWords, settle, settled } from '@/lib/review/settle'
import type { Mode, Reviewed, Reviewer, Role, Thread, Version } from '@/lib/review/types'
import { Button } from '../button'
import { ask } from '../center-alert'
import { Menu } from '../menu'
import { Offcanvas } from '../offcanvas'
import { toast } from '../toast'
import { type AddOn, FileMenu, useAddOns } from '../writing/add-ons'
import { type Acts, ChangeNote, CommentNote } from './notes'
import { ReviewText } from './review-text'
import { type Item, Note, Side } from './side'
import { FindBar, Tools } from './tools'
import { Versions } from './versions'

const modes: Record<Mode, { label: string; icon: ReactNode }> = {
  edit: { label: tr('Editing'), icon: <PencilSimpleIcon /> },
  suggest: { label: tr('Suggesting'), icon: <PencilSimpleLineIcon /> },
  view: { label: tr('Viewing'), icon: <EyeIcon /> },
}
const allowed: Record<Role, Mode[]> = { edit: ['edit', 'suggest', 'view'], suggest: ['suggest', 'view'], comment: ['view'] }
const looks = { all: tr('Show changes'), accepted: tr('As if all accepted'), original: tr('Original text') }

type Props = {
  label: string
  value: Reviewed
  /** Gets the whole document, with its comments and versions, after every change. */
  onChange: (value: Reviewed) => void
  people: Reviewer[]
  me: Reviewer
  /** The way of working at first. */
  start?: Mode
  /** Nobody can change a finished document. */
  locked?: boolean
  now?: () => Date
  /** Extra tools, such as exportWord(). They are read once, when the editor opens. */
  addOns?: AddOn[]
}

const none: AddOn[] = []

const realNow = () => new Date()

/** A document several people work on in turns: tracked changes, comments and versions. */
export function ReviewEditor({ label, value, onChange, people, me, start = 'suggest', locked, now = realNow, addOns = none }: Props) {
  const [picked, setMode] = useState<Mode>(start)
  const mode: Mode = locked ? 'view' : allowed[me.can].includes(picked) ? picked : (allowed[me.can][0] as Mode)
  const [look, setLook] = useState<keyof typeof looks>('all')
  const [active, setActive] = useState<string>()
  const [draft, setDraft] = useState<Thread>()
  const [sheet, setSheet] = useState(false)
  const [finding, setFinding] = useState(false)
  const [versions, setVersions] = useState(false)
  const [done, setDone] = useState(false)
  const [news, setNews] = useState('')
  const column = useRef<HTMLDivElement>(null)

  // The editor outlives each render, so it reads the latest of these from here.
  const live = useRef({ mode, me, value, onChange, now })
  live.current = { mode, me, value, onChange, now }
  const save = (next: Partial<Reviewed>) => {
    live.current.value = { ...live.current.value, ...next }
    live.current.onChange(live.current.value)
  }
  const [extensions] = useState(() => [
    ...reviewExtensions({ people: people.map((p) => p.name), author: () => (live.current.mode === 'suggest' ? live.current.me.name : undefined), now: () => live.current.now() }),
    Find,
    ...addOns.flatMap((a) => a.extensions ?? []),
  ])
  const editor = useEditor({
    extensions,
    content: value.content,
    editable: mode !== 'view',
    editorProps: { attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': label, class: 'long-text review-text min-h-60 px-5 py-6 outline-none sm:px-8 sm:py-8' } },
    onUpdate: ({ editor: e }) => save({ content: e.getJSON() }),
    onSelectionUpdate: ({ editor: e }) => {
      const { $from, empty } = e.state.selection
      if (!empty) return
      const near = [$from.nodeAfter, $from.nodeBefore].flatMap((n) => (n?.isInline ? [...n.marks] : [])).filter((m) => ['added', 'removed', 'restyled', 'comment'].includes(m.type.name))
      const id = (near.at(-1)?.attrs.id as string | undefined) ?? changesOf($from.parent).at(-1)?.id
      setActive((old) => id ?? (old && near.length ? old : undefined))
    },
  })
  useEffect(() => { editor.setEditable(mode !== 'view', false) }, [editor, mode])
  const { doc, empty } = useEditorState({ editor, selector: ({ editor: e }) => ({ doc: e.state.doc, empty: e.state.selection.empty }), equalityFn: (a, b) => a.doc === b?.doc && a.empty === b?.empty })

  const desk = { editor, name: label, canWrite: mode !== 'view', threads: value.threads }
  const { over: dropping, drop } = useAddOns(addOns, desk)
  const changes = useMemo(() => listChanges(doc), [doc])
  const places = useMemo(() => commentPlaces(doc), [doc])
  const comments = value.threads.filter((t) => t.text)
  const open = comments.filter((t) => !t.resolved)
  const settledOnes = comments.filter((t) => t.resolved)

  const apply = (change: (tr: typeof editor.state.tr) => void, quietly?: boolean) => {
    const tr = editor.state.tr
    change(tr)
    tr.setMeta('settled', true)
    if (quietly) tr.setMeta('addToHistory', false)
    // Undo takes this back by itself, not together with what was typed just before.
    else closeHistory(tr)
    editor.view.dispatch(tr)
  }
  const removeComment = (id: string) =>
    apply((tr) => editor.state.doc.descendants((node, pos) => { for (const m of node.marks) if (m.type.name === 'comment' && m.attrs.id === id) tr.removeMark(pos, pos + node.nodeSize, m) }), true)

  const show = (id: string | undefined, pos?: number) => {
    setActive(id)
    if (pos === undefined) return
    const { node } = editor.view.domAtPos(Math.min(pos + 1, editor.state.doc.content.size))
    const el = node instanceof Element ? node : node.parentElement
    el?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const step = (by: number) => {
    if (!changes.length) return
    const at = changes.findIndex((c) => c.id === active)
    const next = changes[at < 0 ? (by > 0 ? 0 : changes.length - 1) : (at + by + changes.length) % changes.length]
    if (next) show(next.id, next.pos)
  }
  const settleThem = (accept: boolean, ids?: Set<string>) => {
    const at = changes.findIndex((c) => ids?.has(c.id))
    apply((tr) => settle(tr, accept, ids))
    const left = listChanges(editor.state.doc)
    setNews(`${accept ? tr('Accepted') : tr('Rejected')}. ${left.length ? tr('{n} changes left', { n: left.length }) : tr('No changes left')}`)
    const next = ids && at >= 0 ? (left[at] ?? left.at(-1)) : undefined
    setActive(next?.id)
    // The button that was pressed is gone, so the keyboard moves to the next note.
    requestAnimationFrame(() => next && [...document.querySelectorAll<HTMLElement>('[data-note]')].find((el) => el.dataset.note === next.id && el.offsetParent)?.focus({ preventScroll: true }))
    if (!ids) toast(tr('Every change {x}', { x: accept ? tr('accepted') : tr('rejected') }), { undo: () => editor.commands.undo() })
  }
  const decide = async (accept: boolean, ids?: Set<string>) => {
    if (accept || !losesWords(editor.state.doc, ids) || (await ask(tr('Reject this layout change?'), { detail: tr('Some of these words were written or accepted after it. They will go too.'), yes: tr('Reject it'), kind: 'warning', danger: true }))) settleThem(accept, ids)
  }

  const thread = (id: string, next: (t: Thread) => Thread) => {
    const all = live.current.value.threads
    const found = all.find((t) => t.id === id)
    // Talk about a change starts with its first reply.
    const change = changes.find((c) => c.id === id)
    if (found) save({ threads: all.map((t) => (t.id === id ? next(t) : t)) })
    else if (change) save({ threads: [...all, next({ id, who: change.who, at: change.at, text: '', replies: [] })] })
  }
  const stamp = () => ({ id: newId(me.name, now()), who: me.name, at: now().toISOString() })
  const acts: Acts = {
    people, me: locked ? { ...me, can: 'comment' } : me, now,
    decide: (accept, change: Change) => decide(accept, new Set([change.id])),
    reply: (id, text) => thread(id, (t) => ({ ...t, replies: [...t.replies, { ...stamp(), text }] })),
    edit: (id, reply, text) => thread(id, (t) => (reply ? { ...t, replies: t.replies.map((r) => (r.id === reply ? { ...r, text } : r)) } : { ...t, text })),
    remove: (id, reply) => {
      const before = live.current.value.threads
      if (reply) return thread(id, (t) => ({ ...t, replies: t.replies.filter((r) => r.id !== reply) }))
      save({ threads: before.filter((t) => t.id !== id) })
      // The mark stays until the page closes, so undo can bring the comment back in its place.
      toast(tr('Comment deleted'), { undo: () => save({ threads: before }) })
    },
    resolve: (id, yes) => {
      thread(id, (t) => ({ ...t, resolved: yes ? { who: me.name, at: now().toISOString() } : undefined }))
      if (!yes) setActive(id)
    },
  }
  const hasColumn = () => !!column.current?.offsetParent
  const comment = () => {
    const { from, to } = editor.state.selection
    const mark = editor.schema.marks.comment
    if (from === to || !mark || draft) return
    const next = { ...stamp(), text: '', quote: editor.state.doc.textBetween(from, to, ' ').slice(0, 120), replies: [] }
    apply((tr) => tr.addMark(from, to, mark.create({ id: next.id })), true)
    setDraft(next)
    setActive(next.id)
    if (!hasColumn()) setSheet(true)
  }
  const dropDraft = () => {
    if (draft) removeComment(draft.id)
    setDraft(undefined)
    setActive(undefined)
  }

  const items: Item[] = [
    ...changes.map((c) => ({ id: c.id, pos: c.pos, name: tr('Change by {who}', { who: c.who }), note: <ChangeNote change={c} thread={value.threads.find((t) => t.id === c.id)} active={active === c.id} acts={acts} /> })),
    ...open.map((t) => ({ id: t.id, pos: places.get(t.id), name: tr('Comment by {who}', { who: t.who }), note: <>{!places.has(t.id) && <p className="mb-2 text-[0.8125rem] text-ink-2">{tr('These words are gone: “')}{t.quote}”</p>}<CommentNote thread={t} active={active === t.id} acts={acts} /></> })),
    ...(draft ? [{ id: draft.id, pos: places.get(draft.id), name: tr('New comment'), note: <CommentNote thread={draft} active acts={acts} onCancel={dropDraft} onSave={(text) => { save({ threads: [...live.current.value.threads, { ...draft, text }] }); setDraft(undefined) }} /> }] : []),
  ].sort((a, b) => (a.pos ?? Infinity) - (b.pos ?? Infinity))

  const quoted = (id: string) => `u-comment[data-id=${JSON.stringify(id)}]`
  const lit = [...open.map((t) => t.id), ...(draft ? [draft.id] : [])].map(quoted).join()
  const saveVersion = (name: string): Version => ({ ...stamp(), name, content: editor.getJSON() })
  const at = changes.findIndex((c) => c.id === active)
  const saved = items.length
  const words = changes.length ? (changes.length === 1 ? tr('1 change') : tr('{n} changes', { n: changes.length })) : tr('No changes')

  return (
    <div
      className="@container w-full min-w-0"
      onKeyDown={(e) => {
        if (!(e.ctrlKey || e.metaKey) || !e.altKey) return
        const act = { KeyM: comment, KeyJ: () => step(1), KeyK: () => step(-1) }[e.code]
        if (!act) return
        e.preventDefault()
        act()
      }}
    >
      {/* Only open comments are lit, and the active note's words stand out. */}
      <style>{`${lit || 'u-none'}{background:color-mix(in oklab,var(--warn) 16%,transparent);border-bottom:2px solid var(--warn);cursor:pointer}${active ? `.review-text :is(ins,del,u-restyled,u-comment,table,tr,td,th,img,hr)[data-id=${JSON.stringify(active)}]{box-shadow:0 0 0 2px color-mix(in oklab,var(--focus) 45%,transparent)}` : ''}`}</style>
      <p role="status" className="sr-only">{news}</p>
      <div {...drop} className={cx('rounded-xl bg-panel', dropping ? 'ring-2 ring-focus' : 'ring-1 ring-line')}>
        <div className="top-(--bar,0px) z-10 rounded-t-xl border-b border-line bg-panel @2xl:sticky">
          <div className="flex flex-wrap items-center gap-1 p-1.5">
            {allowed[me.can].length > 1 && !locked && (
              <Menu trigger={<Button look="secondary" size="small" aria-label={tr('{label}, way of working', { label: modes[mode].label })}>{modes[mode].icon}{modes[mode].label}<CaretDownIcon aria-hidden className="size-3! text-ink-3" /></Button>} entries={allowed[me.can].map((m) => ({ ...modes[m], checked: m === mode, run: () => setMode(m) }))} />
            )}
            {mode === 'view' && look === 'all' && !locked && <Button look="secondary" size="small" disabled={empty} onClick={comment}><ChatCenteredTextIcon aria-hidden />{tr('Comment')}</Button>}
            <Menu trigger={<Button look="quiet" size="small">{looks[look]}<CaretDownIcon aria-hidden className="size-3! text-ink-3" /></Button>} entries={(Object.keys(looks) as (keyof typeof looks)[]).map((l) => ({ label: looks[l], checked: l === look, run: () => setLook(l) }))} />
            <span className="flex-1" />
            {look === 'all' && (
              <div role="group" aria-label={tr('Changes')} className="flex items-center gap-0.5">
                <span className="px-1.5 text-[0.8125rem] whitespace-nowrap text-ink-2">{at >= 0 ? tr('{at} of {words}', { at: at + 1, words }) : words}</span>
                <Button look="quiet" size="small" icon aria-label={tr('Previous change')} title={tr('Previous change')} disabled={!changes.length} onClick={() => step(-1)}><CaretUpIcon /></Button>
                <Button look="quiet" size="small" icon aria-label={tr('Next change')} title={tr('Next change')} disabled={!changes.length} onClick={() => step(1)}><CaretDownIcon /></Button>
                {me.can === 'edit' && !locked && (
                  <Menu align="end" trigger={<Button look="quiet" size="small" disabled={!changes.length}><ChecksIcon aria-hidden />{tr('All')}<CaretDownIcon aria-hidden className="size-3! text-ink-3" /></Button>} entries={[{ label: tr('Accept all changes'), icon: <CheckIcon />, run: () => decide(true) }, { label: tr('Reject all changes'), icon: <XIcon />, danger: true, run: () => decide(false) }]} />
                )}
              </div>
            )}
            <FileMenu addOns={addOns} desk={desk} />
            <Button look="quiet" size="small" onClick={() => setVersions(true)}><ClockCounterClockwiseIcon aria-hidden />{tr('Versions')}</Button>
            {look === 'all' && <Button look="quiet" size="small" className="@4xl:hidden" onClick={() => setSheet(true)}><ChatCenteredTextIcon aria-hidden />{tr('Notes')}{saved > 0 && ` (${saved})`}</Button>}
          </div>
          {mode !== 'view' && look === 'all' && <div className="border-t border-line p-1.5"><Tools editor={editor} onComment={comment} finding={finding} onFind={() => setFinding(!finding)} addOns={addOns} desk={desk} /></div>}
          {finding && look === 'all' && <FindBar editor={editor} canChange={mode !== 'view'} onClose={() => setFinding(false)} />}
        </div>
        <div className="@4xl:grid @4xl:grid-cols-[minmax(0,1fr)_19rem]">
          <div
            className={cx(look !== 'all' && 'hidden')}
            onClick={(e) => {
              const id = (e.target as Element).closest<HTMLElement>('[data-id]')?.dataset.id
              if (!id || !items.some((i) => i.id === id) || !empty) return
              setActive(id)
              if (!hasColumn() && mode === 'view') setSheet(true)
            }}
          >
            <EditorContent editor={editor} />
            {!empty && !draft && !locked && (
              <div className="pointer-events-none sticky bottom-4 z-10 flex justify-center pb-4 @4xl:hidden"><Button className="pointer-events-auto shadow-pop" onClick={comment}><ChatCenteredTextIcon aria-hidden />{tr('Comment on this')}</Button></div>
            )}
          </div>
          {look !== 'all' && <div className="px-5 py-6 sm:px-8 sm:py-8"><ReviewText key={`${look}${doc.content.size}`} label={looks[look]} content={(settled(doc, look === 'accepted') as Node).toJSON() as object} /></div>}
          {look === 'all' && (
            <aside ref={column} aria-label={tr('Notes')} className="hidden rounded-ee-xl border-s border-line bg-side p-3 @4xl:block">
              <Side editor={editor} items={items} active={active} onActive={(id) => show(id, items.find((i) => i.id === id)?.pos)} />
              {!items.length && <p className="p-2 text-ink-2">{tr('No open notes. Select some words to comment on them.')}</p>}
              {settledOnes.length > 0 && (
                <div className="mt-4">
                  <Button look="quiet" size="small" aria-expanded={done} onClick={() => setDone(!done)}>{tr('{x} {n} resolved', { x: done ? tr('Hide') : tr('Show'), n: settledOnes.length })}</Button>
                  {done && <div className="mt-2 grid gap-2.5">{settledOnes.map((t) => <Note key={t.id} item={{ id: t.id, name: tr('Resolved comment by {who}', { who: t.who }), note: <CommentNote thread={t} active={false} acts={acts} /> }} active={false} onActive={() => {}} />)}</div>}
                </div>
              )}
            </aside>
          )}
        </div>
      </div>

      {/* On a small screen the notes come up from the bottom. */}
      <Offcanvas side="bottom" title={tr('Notes')} open={sheet} onOpenChange={(o) => { setSheet(o); if (!o && draft) dropDraft() }}>
        <div className="grid gap-2.5">
          {(draft ? items.filter((i) => i.id === draft.id) : items).map((i) => <Note key={i.id} item={i} active={i.id === active} onActive={(id) => show(id, i.pos)} />)}
          {!items.length && <p className="text-ink-2">{tr('No open notes.')}</p>}
          {!draft && settledOnes.map((t) => <Note key={t.id} item={{ id: t.id, name: tr('Resolved comment by {who}', { who: t.who }), note: <CommentNote thread={t} active={false} acts={acts} /> }} active={false} onActive={() => {}} />)}
        </div>
      </Offcanvas>
      {versions && (
        <Versions
          doc={doc} versions={value.versions} now={now} canChange={me.can === 'edit' && !locked} onClose={() => setVersions(false)}
          onSave={(name) => { save({ versions: [...live.current.value.versions, saveVersion(name)] }); toast(tr('{name} saved', { name })) }}
          onBack={(v) => {
            save({ versions: [...live.current.value.versions, saveVersion(tr('Before going back to {name}', { name: v.name }))] })
            const back = readDocument(v.content, editor.schema)
            apply((tr) => { tr.replaceWith(0, tr.doc.content.size, back.content); tr.setSelection(TextSelection.atStart(tr.doc)) })
            setVersions(false)
            toast(tr('{name} is back', { name: v.name }), { detail: tr('The text you had is saved as a version too.') })
          }}
        />
      )}
    </div>
  )
}
