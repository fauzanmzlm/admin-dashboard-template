import { ArrowClockwiseIcon, CheckCircleIcon, FolderIcon, HardDrivesIcon, LinkIcon, StarIcon, XIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import type { Can, Entry } from '@/demo/files'
import { members } from '@/demo/pages'
import { cx } from '@/lib/cx'
import { Avatar, AvatarGroup } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Dialog, DialogClose } from '@/ui/dialog'
import { Progress } from '@/ui/progress'
import { SearchPick } from '@/ui/search-pick'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { toast } from '@/ui/toast'
import { type Branch, Tree } from '@/ui/tree'
import { below, files, inBin, me, parts, send, share, sizeOf, star, stop, taken, uploads } from './changes'
import { bytes, kinds, Thumb, when } from './look'

export const things = (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`

/** The folders as a tree. `without` leaves out some, with everything in them. */
export function folderTree(all: Entry[], without: string[] = []): Branch[] {
  const inside = (id: string): Branch[] | undefined => {
    const list = all.filter((e) => e.kind === 'folder' && e.in === id && !e.binned && !without.includes(e.id)).sort((a, b) => a.name.localeCompare(b.name))
    return list.length ? list.map((e) => ({ id: e.id, name: e.name, icon: <FolderIcon aria-hidden />, children: inside(e.id) })) : undefined
  }
  return [{ id: 'all', name: 'All files', icon: <HardDrivesIcon aria-hidden />, children: inside('all') }]
}

/** The name turns into a field. The ending stays as it is, so the file still opens. */
export function NameField({ e, done }: { e: Entry; done: (name?: string) => void }) {
  const [base, end] = parts(e)
  const [text, setText] = useState(base)
  const [error, setError] = useState<string>()
  const input = useRef<HTMLInputElement>(null)
  const over = useRef(false)
  useEffect(() => {
    // The menu that opened this may take the focus back for a moment.
    const timer = setTimeout(() => document.activeElement !== input.current && input.current?.focus(), 30)
    return () => clearTimeout(timer)
  }, [])
  const finish = (leaving?: boolean) => {
    if (over.current) return
    const name = text.trim() + end
    const wrong = !text.trim() ? 'Type a name.' : /[\\/:*?"<>|]/.test(text) ? 'Leave out / \\ : * ? " < > |' : taken(e.in, name, e.id) ? 'That name is taken.' : undefined
    if (wrong && !leaving) return setError(wrong)
    over.current = true
    done(wrong || name === e.name ? undefined : name)
  }
  return (
    <span className="relative flex min-w-0 items-center gap-0.5">
      <input
        ref={input}
        autoFocus
        aria-label={`New name for ${e.name}`}
        aria-invalid={!!error}
        value={text}
        onFocus={(x) => x.target.select()}
        onChange={(x) => { setText(x.target.value); setError(undefined) }}
        onBlur={(x) => x.relatedTarget?.closest('[role=menu]') || document.activeElement === x.target || finish(true)}
        onKeyDown={(x) => {
          x.stopPropagation()
          if (x.key === 'Enter') finish()
          if (x.key === 'Escape') { over.current = true; done() }
        }}
        className={cx('h-7 w-full min-w-0 rounded-md bg-panel px-1.5 select-text', error && 'outline-2 outline-bad')}
      />
      {end && <span className="shrink-0 text-ink-2">{end}</span>}
      {error && <span role="alert" className="absolute start-0 top-full z-10 mt-1 rounded-md bg-bad-fill px-2 py-1 text-[0.8125rem] whitespace-nowrap text-bad">{error}</span>}
    </span>
  )
}

export function MoveDialog({ ids, close, move }: { ids: string[]; close: () => void; move: (to: string) => void }) {
  const all = files.use()
  const first = all.find((e) => e.id === ids[0])
  const [to, setTo] = useState<string>()
  const same = to === undefined || ids.every((id) => all.find((e) => e.id === id)?.in === to)
  return (
    <Dialog open onOpenChange={(o) => !o && close()} title={ids.length === 1 ? `Move ${first?.name}` : `Move ${things(ids.length)}`} intro="Choose a folder." actions={<><DialogClose render={<Button look="secondary">Cancel</Button>} /><Button disabled={same} onClick={() => to && move(to)}>Move here</Button></>}>
      <Tree label="Folders" asMenu branches={folderTree(all, ids)} startOpen={['all']} picked={to} onPick={(b) => setTo(b.id)} />
    </Dialog>
  )
}

export function ShareDialog({ e, link, close }: { e: Entry; link: string; close: () => void }) {
  const [who, setWho] = useState<string>()
  const team = members.filter((m) => !m.waiting && m.name !== me && !e.people.some((p) => p.who === m.name))
  const save = (people = e.people, open = !!e.link) => share(e.id, people, open)
  return (
    <Dialog open onOpenChange={(o) => !o && close()} size="medium" title={`Share ${e.name}`} actions={<><Button look="secondary" className="sm:me-auto" onClick={() => copyLink(link)}><LinkIcon aria-hidden />Copy link</Button><DialogClose render={<Button>Done</Button>} /></>}>
      <div className="flex items-end gap-2">
        <SearchPick className="min-w-0 flex-1" label="Add someone" placeholder="Type a name" options={team.map((m) => ({ value: m.name, label: m.name, note: m.email }))} value={who} onChange={setWho} />
        <Button size="large" className="h-10!" disabled={!who} onClick={() => { if (who) save([...e.people, { who, can: 'view' }]); setWho(undefined) }}>Add</Button>
      </div>
      <ul aria-label="People who can open it" className="mt-5 grid gap-3">
        <li className="flex items-center gap-3"><Avatar name={e.by} decorative /><span className="flex-1 font-[560]">{e.by}</span><span className="text-ink-2">Owner</span></li>
        {e.people.map((p) => (
          <li key={p.who} className="flex items-center gap-3">
            <Avatar name={p.who} decorative /><span className="min-w-0 flex-1 truncate font-[560]">{p.who}</span>
            <Select<Can> hideLabel className="w-32" label={`What ${p.who} can do`} options={[{ value: 'view', label: 'Can view' }, { value: 'edit', label: 'Can edit' }]} value={p.can} onChange={(can) => save(e.people.map((x) => (x.who === p.who ? { ...x, can } : x)))} />
            <Button look="quiet" icon aria-label={`Remove ${p.who}`} onClick={() => save(e.people.filter((x) => x.who !== p.who))}><XIcon aria-hidden /></Button>
          </li>
        ))}
      </ul>
      <div className="mt-5 border-t border-line pt-4 pb-1">
        <Switch checked={!!e.link} onCheckedChange={(on) => save(e.people, on)}>Anyone with the link can view</Switch>
      </div>
    </Dialog>
  )
}
export const copyLink = (link: string) => {
  navigator.clipboard.writeText(link).then(() => toast('Link copied'), () => toast('The link was not copied', { detail: link, bad: true }))
}

export type Clash = { name: string; to: string; settle: (how: 'replace' | 'both') => void }
/** Asks once for each name that is taken, or once for all of them. */
export function ClashDialog({ clashes, done }: { clashes: Clash[]; done: (how: 'replace' | 'both' | 'skip', all: boolean) => void }) {
  const [every, setEvery] = useState(false)
  const first = clashes[0]
  const folder = files.use().find((e) => e.id === first?.to)?.name ?? 'All files'
  if (!first) return null
  const rest = clashes.length - 1
  return (
    <Dialog open onOpenChange={(o) => !o && done('skip', true)} title={`${first.name} is already in ${folder}`} intro="Replacing moves the old one to the bin." actions={<><Button look="quiet" onClick={() => done('skip', every)}>Skip</Button><Button look="secondary" onClick={() => done('replace', every)}>Replace</Button><Button onClick={() => done('both', every)}>Keep both</Button></>}>
      {rest > 0 && <Checkbox checked={every} onCheckedChange={setEvery}>{`Do the same for ${rest} more`}</Checkbox>}
    </Dialog>
  )
}

export function UploadPanel() {
  const list = uploads.use()
  const going = list.filter((u) => u.state === 'going').length
  const failed = list.filter((u) => u.state === 'failed').length
  if (!list.length) return null
  const title = going ? `Uploading ${going} ${going === 1 ? 'file' : 'files'}` : failed ? `${failed} did not upload` : `${list.length} uploaded`
  return (
    <section aria-label="Uploads" className="absolute start-1 bottom-2 z-10 w-80 max-w-[calc(100%-0.5rem)] rounded-xl bg-pop shadow-pop">
      <header className="flex items-center gap-2 py-2 ps-4 pe-2"><p role="status" className="flex-1 font-[560]">{title}</p>{!going && <Button look="quiet" size="small" icon aria-label="Close uploads" onClick={() => uploads.set(() => [])}><XIcon aria-hidden /></Button>}</header>
      <ul className="max-h-56 overflow-y-auto px-2 pb-2">
        {list.map((u) => (
          <li key={u.id} className="flex min-h-11 items-center gap-2 ps-2">
            <div className="min-w-0 flex-1"><p className="truncate">{u.name}</p>{u.state === 'going' ? <Progress hideLabel label={`Uploading ${u.name}`} value={u.done} /> : u.error && <p className="text-[0.8125rem] text-bad">{u.error}</p>}</div>
            {u.state === 'done' ? <CheckCircleIcon size={20} weight="fill" className="m-1.5 text-good" aria-label="Uploaded" /> : (
              <>
                {u.error === 'No connection' && <Button look="quiet" size="small" icon aria-label={`Try ${u.name} again`} onClick={() => send(u.id)}><ArrowClockwiseIcon aria-hidden /></Button>}
                <Button look="quiet" size="small" icon aria-label={`${u.state === 'going' ? 'Stop' : 'Remove'} ${u.name}`} onClick={() => stop(u.id)}><XIcon aria-hidden /></Button>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** About one file, several, or the folder that is open. */
export function Details({ list, title, share: open }: { list: Entry[]; title: string; share: (e: Entry) => void }) {
  const all = files.use()
  const e = list[0]
  if (!e || list.length > 1)
    return (
      <div>
        <h2 className="truncate">{list.length ? things(list.length) : title}</h2>
        <p className="mt-1 text-ink-2">{list.length ? `${bytes(list.reduce((sum, x) => sum + sizeOf(all, x), 0))} together` : 'Choose a file to see more about it.'}</p>
      </div>
    )
  const facts: [string, string][] = [
    ['Kind', kinds[e.kind].name],
    ...(e.kind === 'folder' ? [['Inside', things(below(all, e.id).filter((x) => !inBin(all, x)).length)] as [string, string]] : []),
    ['Size', bytes(sizeOf(all, e))], ['Changed', when(e.changed)], [e.from ? 'Shared by' : 'Owner', e.from?.who ?? e.by],
    ['Where', e.in === 'all' ? 'All files' : e.in === 'shared' ? 'Shared with me' : (all.find((x) => x.id === e.in)?.name ?? 'All files')],
  ]
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <Thumb e={e} />
      <div className="flex items-start gap-2">
        <h2 className="min-w-0 flex-1 [overflow-wrap:anywhere]">{e.name}</h2>
        {!e.binned && <Button look="quiet" size="small" icon aria-label="Star" aria-pressed={!!e.star} onClick={() => star([e.id], !e.star)}><StarIcon weight={e.star ? 'fill' : 'regular'} className={e.star ? 'text-chart-2' : undefined} /></Button>}
      </div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 [&_dt]:text-ink-2">{facts.map(([k, v]) => <div key={k} className="contents"><dt>{k}</dt><dd className="text-end [overflow-wrap:anywhere]">{v}</dd></div>)}</dl>
      {!e.from && !e.binned && (
        <section>
          <h3 className="mb-2 font-[560]">Who can open it</h3>
          <div className="flex items-center justify-between gap-3"><AvatarGroup max={3} people={[{ name: e.by }, ...e.people.map((p) => ({ name: p.who }))]} /><Button look="secondary" size="small" onClick={() => open(e)}>Share</Button></div>
          {e.link && <p className="mt-2 text-[0.8125rem] text-ink-2">Also anyone with the link.</p>}
        </section>
      )}
      <section>
        <h3 className="mb-2 font-[560]">What changed</h3>
        <ul className="grid gap-2.5">{e.log.slice(0, 6).map((l, i) => <li key={i}><p>{l.what}</p><p className="text-[0.8125rem] text-ink-2">{l.who}, {when(l.when)}</p></li>)}</ul>
      </section>
    </div>
  )
}
