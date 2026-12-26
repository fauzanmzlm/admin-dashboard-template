import { ArrowCounterClockwiseIcon, CaretRightIcon, ClockIcon, CopyIcon, DownloadSimpleIcon, EyeIcon, FolderPlusIcon, FolderSimpleIcon, FolderOpenIcon, FoldersIcon, type Icon, InfoIcon, LinkIcon, ListIcon, MagnifyingGlassIcon, PencilSimpleIcon, SquaresFourIcon, StarIcon, TrashIcon, UploadSimpleIcon, UsersIcon, XIcon } from '@phosphor-icons/react'
import { type DragEvent, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { today } from '@/demo/data'
import type { Entry } from '@/demo/files'
import { useData } from '@/lib/api'
import { cx } from '@/lib/cx'
import { daysBetween } from '@/lib/dates'
import { locale, tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import { Empty } from '@/ui/bits'
import { Button, ButtonGroup } from '@/ui/button'
import { ask } from '@/ui/center-alert'
import { TextField } from '@/ui/field'
import { FileGrid } from '@/ui/file-grid'
import { Lightbox } from '@/ui/lightbox'
import type { MenuEntry } from '@/ui/menu'
import { Offcanvas } from '@/ui/offcanvas'
import { Failed } from '@/ui/panel'
import { Progress } from '@/ui/progress'
import { Select } from '@/ui/select'
import { Bone, Loading } from '@/ui/skeleton'
import { toast } from '@/ui/toast'
import { Tree } from '@/ui/tree'
import { above, bin, copy, erase, files, freeName, inBin, KEEP, move, newFolder, putBack, rename, sizeOf, star, taken, upload } from './changes'
import { bytes, dayGroup, download, kinds, previewOf, Thumb, when } from './look'
import { type Clash, ClashDialog, copyLink, Details, folderTree, MoveDialog, NameField, ShareDialog, things, UploadPanel } from './parts'

type View = 'folder' | 'recent' | 'starred' | 'shared' | 'bin'
const views: { id: View; name: string; Icon: Icon; empty: string }[] = [
  { id: 'recent', name: tr('Recent'), Icon: ClockIcon, empty: tr('Files show up here when someone changes them.') },
  { id: 'starred', name: tr('Starred'), Icon: StarIcon, empty: tr('Star a file or folder to find it here.') },
  { id: 'shared', name: tr('Shared with me'), Icon: UsersIcon, empty: tr('What others share with you comes here.') },
  { id: 'bin', name: tr('Bin'), Icon: TrashIcon, empty: tr('Deleted files stay here for {KEEP} days.', { KEEP }) },
]
type Sort = 'name' | 'new' | 'large'
type Only = 'all' | 'picture' | 'paper' | 'sheet' | 'video'
const only: Record<Only, (e: Entry) => boolean> = {
  all: () => true, picture: (e) => e.kind === 'picture' || e.kind === 'drawing', paper: (e) => e.kind === 'text' || e.kind === 'pdf', sheet: (e) => e.kind === 'sheet', video: (e) => e.kind === 'video',
}
/** Stays while someone visits other pages. */
const look = createStore<{ view: 'grid' | 'list'; sort: Sort; details: boolean }>({ view: 'grid', sort: 'name', details: true })
const ROOM = 500e6
const wide = () => matchMedia('(min-width: 85rem)').matches
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const pathOf = (id: string) => (id === 'all' ? '/files' : `/files/folder/${id}`)

export function FilesPage() {
  const { view: at = 'folder', id: folderId = 'all' } = useParams()
  const go = useNavigate()
  const [query, setQuery] = useSearchParams()
  const { data, failed, reload } = useData('/files')
  const all = files.use()
  const { view, sort, details } = look.use()
  const [search, setSearch] = useState('')
  const [kind, setKind] = useState<Only>('all')
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set())
  const [renaming, setRenaming] = useState<string>()
  const [over, setOver] = useState<string>()
  const [moving, setMoving] = useState<string[]>()
  const [sharing, setSharing] = useState<string>()
  const [clashes, setClashes] = useState<Clash[]>([])
  const [dropping, setDropping] = useState(false)
  const [menu, setMenu] = useState(false)
  const [aside, setAside] = useState<'end' | 'bottom'>()
  const input = useRef<HTMLInputElement>(null)

  const special = views.find((v) => v.id === at)
  const folder = all.find((e) => e.id === folderId && e.kind === 'folder' && !inBin(all, e))
  const lost = !special && folderId !== 'all' && !folder
  const here = special ? undefined : folderId
  const title = special?.name ?? folder?.name ?? (lost ? tr('Folder not found') : tr('All files'))
  const words = plain(search.trim())
  /** New things land in the open folder, or at the top from the other screens. */
  const target = here && !lost ? here : 'all'

  // A new screen starts clean.
  const place = `${at}/${folderId}`
  const [was, setWas] = useState(place)
  if (was !== place) {
    setWas(place)
    setPicked(new Set())
    setSearch('')
    setKind('all')
    setRenaming(undefined)
    setMenu(false)
  }

  const inView = (e: Entry) => {
    if (special?.id === 'bin') return !!e.binned
    if (inBin(all, e)) return false
    if (special?.id === 'recent') return e.kind !== 'folder' && e.in !== 'shared' && daysBetween(e.changed.slice(0, 10), today) < 31
    if (special?.id === 'starred') return !!e.star
    if (special?.id === 'shared') return e.in === 'shared'
    // Searching looks through the folders inside this one too.
    return words ? e.in !== 'shared' && (folderId === 'all' || above(all, e).some((x) => x.id === folderId)) : e.in === folderId
  }
  const inside = lost ? [] : all.filter(inView)
  const order: Record<Sort, (a: Entry, b: Entry) => number> = {
    name: (a, b) => a.name.localeCompare(b.name, locale, { numeric: true }), new: (a, b) => b.changed.localeCompare(a.changed), large: (a, b) => sizeOf(all, b) - sizeOf(all, a),
  }
  const list = inside.filter((e) => only[kind](e) && plain(e.name).includes(words)).sort((a, b) => (special?.id === 'recent' ? order.new(a, b) : Number(b.kind === 'folder') - Number(a.kind === 'folder') || order[sort](a, b)))
  const groups = special?.id === 'recent' ? [...Map.groupBy(list, (e) => dayGroup(e.changed))].map(([name, items]) => ({ name, items })) : [{ items: list }]
  const chosen = list.filter((e) => picked.has(e.id))
  const ids = chosen.map((e) => e.id)
  const one = chosen.length === 1 ? chosen[0] : undefined
  const mine = chosen.every((e) => e.from?.can !== 'view')

  const showing = list.filter((e) => e.kind !== 'folder')
  const openAt = showing.findIndex((e) => e.id === query.get('open'))
  const peek = (id?: string) => setQuery(id ? { open: id } : {}, { replace: true })
  const linkTo = (e: Entry) => `${location.origin}${e.kind === 'folder' ? pathOf(e.id) : `${e.in === 'shared' ? '/files/shared' : pathOf(e.in)}?open=${e.id}`}`

  const eraseForGood = async (ids: string[]) => {
    if (!(await ask(tr('Delete {all} for good?', { all: say(all.filter((e) => ids.includes(e.id))) }), { detail: tr('Nobody can get this back.'), yes: tr('Delete for good'), no: tr('Keep'), danger: true }))) return
    erase(ids)
    toast(tr('{n} deleted', { n: things(ids.length) }))
    setPicked(new Set())
  }

  const open = (e: Entry) => {
    if (e.binned) return toast(tr('{name} is in the bin', { name: e.name }), { detail: tr('Put it back to open it.') })
    if (e.kind === 'folder') void go(pathOf(e.id))
    else peek(e.id)
  }
  const say = (list: Entry[]) => (list.length === 1 ? (list[0]?.name ?? '') : things(list.length))
  const remove = (which = ids) => {
    const list = all.filter((e) => which.includes(e.id))
    if (special?.id === 'bin') return void eraseForGood(which)
    if (!list.length || list.some((e) => e.from?.can === 'view')) return
    const undo = bin(which)
    toast(tr('{list} moved to the bin', { list: say(list) }), { undo })
  }
  const restore = () => {
    const undo = putBack(ids)
    toast(tr('{chosen} put back', { chosen: say(chosen) }), { undo })
  }
  const save = (list = chosen) => {
    const missing = list.filter((e) => e.kind === 'folder' || !download(e))
    if (missing.length) toast(tr('{missing} can\'t be downloaded in this demo', { missing: say(missing) }), { detail: tr('Connect your storage to send the real file.'), bad: true })
  }
  const setView = (next: Partial<ReturnType<typeof look.get>>) => look.set((now) => ({ ...now, ...next }))

  const canDrop = (which: string[], to: string) => {
    if (special?.id === 'bin' || which.some((id) => all.find((e) => e.id === id)?.from?.can === 'view')) return false
    if (to === 'bin') return true
    const spot = all.find((e) => e.id === to)
    return !which.includes(to) && !above(all, spot).some((e) => which.includes(e.id)) && which.some((id) => all.find((e) => e.id === id)?.in !== to)
  }
  /** Moves what it can straight away, and asks about names that are taken. */
  const moveTo = (which: string[], to: string) => {
    setMoving(undefined)
    if (to === 'bin') return remove(which)
    const list = all.filter((e) => which.includes(e.id) && e.in !== to)
    const free = list.filter((e) => !taken(to, e.name))
    const undos = free.map((e) => move(e.id, to, e.name))
    const where = all.find((e) => e.id === to)?.name ?? tr('All files')
    if (free.length) toast(tr('{free} moved to {where}', { free: say(free), where }), { undo: () => undos.reverse().forEach((u) => u()) })
    setClashes(list.filter((e) => !free.includes(e)).map((e) => ({ name: e.name, to, settle: (how) => {
      const undo = move(e.id, to, how === 'both' ? freeName(to, e) : e.name, how === 'replace' ? taken(to, e.name)?.id : undefined)
      toast(tr('{name} moved to {where}', { name: e.name, where }), { undo })
    } })))
    setPicked(new Set())
  }
  const bring = (list: Iterable<File>) => {
    const next: Clash[] = []
    const names = new Set<string>()
    for (const f of list) {
      if (taken(target, f.name) || names.has(f.name.toLowerCase())) next.push({ name: f.name, to: target, settle: (how) => upload(f, target, how === 'both' ? freeName(target, { name: f.name }) : f.name, how === 'replace' ? taken(target, f.name)?.id : undefined) })
      else upload(f, target, f.name)
      names.add(f.name.toLowerCase())
    }
    if (next.length) setClashes(next)
  }
  const make = () => {
    if (special) void go('/files')
    const id = newFolder(target)
    // After the page has changed, which clears what was picked.
    setTimeout(() => {
      setPicked(new Set([id]))
      setRenaming(id)
    }, special ? 60 : 0)
  }
  const pick = <Button onClick={() => input.current?.click()}><UploadSimpleIcon aria-hidden />{tr('Upload')}</Button>

  const fromOutside = (e: DragEvent) => e.dataTransfer.types.includes('Files')
  const drop = (e: DragEvent) => {
    if (!fromOutside(e)) return
    e.preventDefault()
    setDropping(false)
    // Browsers hand over a dropped folder as one odd, empty file.
    const items = [...e.dataTransfer.items].filter((i) => i.kind === 'file')
    const folders = items.filter((i) => i.webkitGetAsEntry?.()?.isDirectory).length
    const real = items.filter((i) => !i.webkitGetAsEntry?.()?.isDirectory).map((i) => i.getAsFile()).filter((f) => f !== null)
    if (folders) toast(tr('Folders were left out'), { detail: tr('Open the folder and drop the files inside it.'), bad: true })
    bring(real.length || folders ? real : e.dataTransfer.files)
  }
  // Dropping beside the page would make the browser leave it.
  useEffect(() => {
    const hold = (e: globalThis.DragEvent) => e.preventDefault()
    window.addEventListener('dragover', hold)
    window.addEventListener('drop', hold)
    return () => {
      window.removeEventListener('dragover', hold)
      window.removeEventListener('drop', hold)
    }
  }, [])

  const entries: MenuEntry[] = !chosen.length
    ? special?.id === 'bin'
      ? [{ label: tr('Empty the bin'), icon: <TrashIcon />, danger: true, disabled: !inside.length, run: () => void eraseForGood(inside.map((e) => e.id)) }]
      : [{ label: tr('New folder'), icon: <FolderPlusIcon />, run: make }, { label: tr('Upload files'), icon: <UploadSimpleIcon />, run: () => input.current?.click() }, 'line', { label: tr('Select everything'), icon: <SquaresFourIcon />, disabled: !list.length, run: () => setPicked(new Set(list.map((e) => e.id))) }]
    : special?.id === 'bin'
      ? [{ label: tr('Put back'), icon: <ArrowCounterClockwiseIcon />, run: restore }, 'line', { label: tr('Delete for good'), icon: <TrashIcon />, danger: true, run: () => void eraseForGood(ids) }]
      : [
          ...(one ? [{ label: tr('Open'), icon: one.kind === 'folder' ? <FolderOpenIcon /> : <EyeIcon />, run: () => open(one) }, ...(one.from ? [] : [{ label: tr('Share'), icon: <UsersIcon />, run: () => setSharing(one.id) }]), { label: tr('Copy link'), icon: <LinkIcon />, run: () => copyLink(linkTo(one)) }] : []),
          { label: chosen.every((e) => e.star) ? tr('Remove star') : tr('Star'), icon: <StarIcon />, run: () => void star(ids, !chosen.every((e) => e.star)) },
          'line',
          ...(one && mine ? [{ label: tr('Rename'), icon: <PencilSimpleIcon />, run: () => setRenaming(one.id) }] : []),
          ...(mine ? [{ label: tr('Move to a folder'), icon: <FolderSimpleIcon />, run: () => setMoving(ids) }] : []),
          { label: special?.id === 'shared' ? tr('Save a copy in All files') : tr('Make a copy'), icon: <CopyIcon />, run: () => {
            const made = copy(ids, special?.id === 'shared' ? 'all' : undefined)
            toast(special?.id === 'shared' ? tr('{chosen} copied to All files', { chosen: say(chosen) }) : tr('Copied {chosen}', { chosen: say(chosen) }), { undo: made.undo })
          } },
          { label: tr('Download'), icon: <DownloadSimpleIcon />, run: () => save() },
          ...(mine ? (['line', { label: tr('Move to the bin'), icon: <TrashIcon />, danger: true, run: () => remove() }] as MenuEntry[]) : []),
        ]

  const used = all.reduce((sum, e) => sum + (e.in === 'shared' ? 0 : e.size), 0)
  const side = (
    <>
      <Tree label={tr('Folders')} asMenu branches={folderTree(all)} startOpen={['all', ...above(all, folder).map((e) => e.id)]} picked={here} over={over} onPick={(b) => void go(pathOf(b.id))} />
      <nav aria-label={tr('Files')} className="mt-3 grid gap-0.5 border-t border-line pt-3">
        {views.map((v) => (
          <Link key={v.id} to={`/files/${v.id}`} data-drop={v.id === 'bin' ? 'bin' : undefined} aria-current={v.id === at ? 'page' : undefined} className={cx('flex h-9 items-center gap-2.5 rounded-lg px-3 text-ink-2 hover:bg-fill hover:text-ink aria-[current]:bg-fill aria-[current]:font-[560] aria-[current]:text-ink', over === 'bin' && v.id === 'bin' && 'bg-fill-strong ring-2 ring-act ring-inset')}>
            <v.Icon aria-hidden size={18} weight={v.id === at ? 'fill' : 'regular'} />{v.name}
          </Link>
        ))}
      </nav>
      <div className="mt-auto px-3 pt-6 pb-4"><Progress label={tr('Space used')} hideLabel value={(used / ROOM) * 100} detail={tr('{used} of {ROOM}', { used: bytes(used), ROOM: bytes(ROOM) })} /><p className="mt-2 text-[0.8125rem] text-ink-2">{tr('{used} of {ROOM} used', { used: bytes(used), ROOM: bytes(ROOM) })}</p></div>
    </>
  )
  const about = <Details list={chosen} title={title} share={(e) => setSharing(e.id)} />
  const shared = all.find((e) => e.id === sharing)
  const empty = !data?.length || (!inside.length && !words)
  const row = view === 'list'

  const show = (e: Entry) => {
    const note = special?.id === 'bin' ? tr('{Math} days left', { Math: Math.max(0, KEEP - daysBetween(e.binned ?? today, today)) }) : e.from ? e.from.who : words && e.in !== folderId ? tr('In {name}', { name: all.find((x) => x.id === e.in)?.name ?? tr('All files') }) : row ? '' : e.kind === 'folder' ? things(all.filter((x) => x.in === e.id && !x.binned).length) : bytes(e.size)
    const name = renaming === e.id ? (
      <NameField e={e} done={(name) => {
        setRenaming(undefined)
        if (name) toast(tr('Renamed to {name}', { name }), { undo: rename(e.id, name) })
        setTimeout(() => document.querySelector<HTMLElement>(`[data-item="${e.id}"]`)?.focus())
      }} />
    ) : <span title={e.name} className={cx('block font-[560]', row ? 'truncate' : 'line-clamp-2 leading-snug [overflow-wrap:anywhere]')}>{e.name}</span>
    const marks = <>{e.star && <StarIcon weight="fill" className="shrink-0 text-chart-2" aria-label={tr('Starred')} />}{(e.people.length > 0 || e.link) && <UsersIcon className="shrink-0 text-ink-2" aria-label={tr('Shared')} />}</>
    if (!row) return <><Thumb e={e} /><div className="px-0.5 pt-2">{name}<span className="mt-0.5 flex items-center gap-1.5 text-[0.8125rem] text-ink-2"><span className="min-w-0 flex-1 truncate">{note}</span>{marks}</span></div></>
    return (
      <>
        <Thumb e={e} small />
        <span className="min-w-0 flex-1">{name}{note && <span className="block truncate text-[0.8125rem] text-ink-2">{note}</span>}</span>
        <span className="flex gap-1.5">{marks}</span>
        <span className="w-32 shrink-0 truncate text-ink-2 max-lg:hidden">{e.by}</span>
        <span className="w-28 shrink-0 truncate text-ink-2 max-sm:hidden">{when(e.changed)}</span>
        <span className="w-16 shrink-0 text-end text-ink-2 max-sm:hidden">{bytes(sizeOf(all, e))}</span>
      </>
    )
  }

  return (
    <div
      data-tall
      className="relative -mb-16 flex h-[calc(100dvh-4.5rem)] min-h-96 lg:-ms-2"
      onDragOver={(e) => { if (fromOutside(e) && data) { e.preventDefault(); setDropping(true) } }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setDropping(false)}
      onDrop={drop}
    >
      <input ref={input} type="file" multiple aria-label={tr('Choose files to upload')} tabIndex={-1} className="sr-only" onChange={(e) => { bring(e.target.files ?? []); e.target.value = '' }} />
      <div className="flex w-52 shrink-0 flex-col overflow-y-auto border-e border-line pe-3 max-lg:hidden">
        <div className="mb-4 grid p-1 [&>button]:w-full">{pick}</div>
        {side}
      </div>

      <section aria-label={title} className="relative flex min-w-0 flex-1 flex-col lg:px-4">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 pb-3">
          {folder && (
            <nav aria-label={tr('Breadcrumb')}><ol className="flex flex-wrap items-center gap-1 text-ink-2">
              {[{ id: 'all', name: tr('All files') }, ...above(all, folder)].map((e, i) => <li key={e.id} className="flex items-center gap-1">{i > 0 && <CaretRightIcon size={12} aria-hidden className="text-ink-3 rtl:-scale-x-100" />}<Link to={pathOf(e.id)} data-drop={e.id} className={cx('-mx-1 rounded-md px-1.5 py-1 hover:bg-fill hover:text-ink', over === e.id && 'bg-fill-strong ring-2 ring-act ring-inset')}>{e.name}</Link></li>)}
            </ol></nav>
          )}
          <div className="flex items-center gap-2">
            <Button look="quiet" icon aria-label={tr('Folders')} className="-ms-2 lg:hidden" onClick={() => setMenu(true)}><FoldersIcon /></Button>
            <h1 className="me-auto min-w-0 truncate">{title}</h1>
            {special?.id === 'bin' ? inside.length > 0 && <Button look="danger" onClick={() => void eraseForGood(inside.map((e) => e.id))}>{tr('Empty the bin')}</Button> : <><Button look="secondary" className="max-sm:hidden" onClick={make}><FolderPlusIcon aria-hidden />{tr('New folder')}</Button><span className="lg:hidden">{pick}</span></>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <TextField hideLabel className="min-w-40 flex-1 max-sm:basis-full" label={tr('Search {title}', { title })} placeholder={tr('Search')} value={search} onValueChange={(text) => { setSearch(text); setPicked(new Set()) }} before={<MagnifyingGlassIcon aria-hidden />} />
            <Select<Only> hideLabel className="w-36 max-sm:min-w-24 max-sm:flex-1" label={tr('Kind of file')} value={kind} onChange={(k) => { setKind(k); setPicked(new Set()) }} options={[{ value: 'all', label: tr('All kinds') }, { value: 'picture', label: tr('Pictures') }, { value: 'paper', label: tr('Documents') }, { value: 'sheet', label: tr('Spreadsheets') }, { value: 'video', label: tr('Videos') }]} />
            {special?.id !== 'recent' && <Select<Sort> hideLabel className="w-32 max-sm:min-w-24 max-sm:flex-1" label={tr('Order')} value={sort} onChange={(sort) => setView({ sort })} options={[{ value: 'name', label: tr('By name') }, { value: 'new', label: tr('Newest') }, { value: 'large', label: tr('Largest') }]} />}
            <ButtonGroup label={tr('View')}>
              <Button look="secondary" icon aria-label={tr('Grid')} aria-pressed={!row} className="size-10 aria-pressed:bg-fill-strong" onClick={() => setView({ view: 'grid' })}><SquaresFourIcon /></Button>
              <Button look="secondary" icon aria-label={tr('List')} aria-pressed={row} className="size-10 aria-pressed:bg-fill-strong" onClick={() => setView({ view: 'list' })}><ListIcon /></Button>
            </ButtonGroup>
            <Button look="secondary" icon aria-label={tr('Details')} title={tr('Details')} aria-pressed={details} className="size-10 min-[85rem]:aria-pressed:bg-fill-strong" onClick={() => (wide() ? setView({ details: !details }) : setAside(matchMedia('(min-width: 40rem)').matches ? 'end' : 'bottom'))}><InfoIcon /></Button>
          </div>
        </div>

        {failed ? <Failed what={tr('Your files')} retry={reload} /> : !data ? (
          <Loading what={tr('your files')} className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-6 p-3">{Array.from({ length: 8 }, (_, i) => <div key={i} className="grid gap-2.5"><Bone className="aspect-4/3 rounded-lg" /><Bone className="h-3 w-4/5" /></div>)}</Loading>
        ) : (
          <FileGrid<Entry>
            label={title}
            groups={data.length ? groups : []}
            view={view}
            show={show}
            picked={picked}
            onPick={setPicked}
            onOpen={open}
            onPeek={open}
            onRename={(e) => !e.binned && e.from?.can !== 'view' && setRenaming(e.id)}
            onRemove={() => remove()}
            entries={entries}
            canDrop={canDrop}
            onDrop={moveTo}
            over={over}
            onOver={setOver}
            isPlace={(e) => e.kind === 'folder' && !e.binned}
          >
            {lost ? <Empty className="pt-16" title={tr('This folder isn\'t here any more')} action={<Button look="secondary" onClick={() => void go('/files')}>{tr('See all files')}</Button>}>{tr('It may be in the bin, or someone may have deleted it.')}</Empty>
              : empty ? <Empty className="pt-16" title={special ? tr('{x} is empty', { x: special.id === 'bin' ? tr('The bin') : special.name }) : tr('Nothing in here yet')} action={special ? undefined : <Button look="secondary" onClick={() => input.current?.click()}><UploadSimpleIcon aria-hidden />{tr('Upload files')}</Button>}>{special?.empty ?? tr('Drop files here, or press the button to choose them.')}</Empty>
              : !list.length && <Empty className="pt-16" title={tr('Nothing matches')} action={<Button look="secondary" onClick={() => { setSearch(''); setKind('all') }}>{tr('Show everything')}</Button>} />}
          </FileGrid>
        )}

        <div className="relative">
          <UploadPanel />
          {chosen.length > 0 && !renaming && (
            <div role="toolbar" aria-label={tr('What to do with the selection')} className="flex items-center gap-1 border-t border-line bg-bg py-2.5">
              <Button look="quiet" icon aria-label={tr('Clear selection')} onClick={() => setPicked(new Set())}><XIcon /></Button>
              <p role="status" className="me-auto truncate font-[560]">{tr('{n} selected', { n: chosen.length })}</p>
              {special?.id === 'bin' ? <><Button look="secondary" onClick={restore}>{tr('Put back')}</Button><Button look="danger" onClick={() => void eraseForGood(ids)}>{tr('Delete for good')}</Button></> : (
                <>
                  <Button look="quiet" icon aria-label={tr('Download')} title={tr('Download')} onClick={() => save()}><DownloadSimpleIcon /></Button>
                  {mine && <Button look="quiet" icon aria-label={tr('Move to the bin')} title={tr('Move to the bin')} onClick={() => remove()}><TrashIcon /></Button>}
                  {one && !one.from && <Button look="secondary" onClick={() => setSharing(one.id)}>{tr('Share')}</Button>}
                  {mine && <Button look="secondary" onClick={() => setMoving(ids)}>{tr('Move')}</Button>}
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {details && <aside aria-label={tr('Details')} tabIndex={0} className="w-72 shrink-0 overflow-y-auto border-s border-line px-5 pb-8 -outline-offset-2 max-[85rem]:hidden">{about}</aside>}

      {dropping && <div className="pointer-events-none absolute inset-0 z-20 grid place-items-center rounded-2xl bg-bg/90 ring-2 ring-act ring-inset"><p className="flex items-center gap-2.5 text-lg font-[560]"><UploadSimpleIcon aria-hidden />{tr('Drop to upload to {x}', { x: target === 'all' ? tr('All files') : title })}</p></div>}
      <Offcanvas side="start" title={tr('Files')} open={menu} onOpenChange={setMenu}><div className="flex min-h-full flex-col">{side}</div></Offcanvas>
      <Offcanvas side={aside} title={tr('Details')} open={!!aside} onOpenChange={(o) => !o && setAside(undefined)}>{about}</Offcanvas>
      {moving && <MoveDialog ids={moving} close={() => setMoving(undefined)} move={(to) => moveTo(moving, to)} />}
      {shared && <ShareDialog e={shared} link={linkTo(shared)} close={() => setSharing(undefined)} />}
      <ClashDialog key={clashes.length} clashes={clashes} done={(how, every) => {
        for (const c of every ? clashes : clashes.slice(0, 1)) if (how !== 'skip') c.settle(how)
        setClashes(every ? [] : clashes.slice(1))
      }} />
      <Lightbox
        noun={tr('file')}
        pictures={showing.map((e) => ({ alt: e.name, caption: <><span className="font-[560]">{e.name}</span><span className="ms-3 text-ink-2">{kinds[e.kind].name}, {bytes(e.size)}</span></>, ...previewOf(e) }))}
        at={data && openAt >= 0 ? openAt : undefined}
        onChange={(i) => peek(i === undefined ? undefined : showing[i]?.id)}
        actions={showing.slice(openAt < 0 ? showing.length : openAt, openAt + 1).map((e) => (
          <span key="actions" className="flex gap-1">
            <Button look="quiet" icon aria-label={tr('Download')} onClick={() => save([e])}><DownloadSimpleIcon aria-hidden /></Button>
            <Button look="quiet" icon aria-label={tr('Copy link')} onClick={() => copyLink(linkTo(e))}><LinkIcon aria-hidden /></Button>
          </span>
        ))}
      />
    </div>
  )
}
