import { type Entry, files as demo, type Can, kindOf } from '@/demo/files'
import { now, today } from '@/demo/data'
import { hhmm } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'

/**
 * Every change to a file goes through here, so this is the place to call your server.
 * `edit`, `add` and `erase` do the work. Each change that can be taken back returns a way to undo it.
 */
export const files = createStore<Entry[]>(demo)
export const me = tr('Inês Matos')
export const KEEP = 30
const rightNow = () => `${today}T${hhmm(now)}`
let count = 0
const newId = () => `new${++count}`

export function edit(ids: string[], next: (e: Entry) => Partial<Entry>, what?: string) {
  const before = new Map(files.get().filter((e) => ids.includes(e.id)).map((e) => [e.id, e]))
  files.set((all) => all.map((e) => (before.has(e.id) ? { ...e, ...next(e), ...(what && { log: [{ who: me, what, when: rightNow() }, ...e.log] }) } : e)))
  return () => files.set((all) => all.map((e) => before.get(e.id) ?? e))
}
const add = (entries: Entry[]) => {
  files.set((all) => [...all, ...entries])
  const ids = new Set(entries.map((e) => e.id))
  return () => files.set((all) => all.filter((e) => !ids.has(e.id)))
}

/** Everything inside a folder, however deep. */
export function below(all: Entry[], id: string): Entry[] {
  return all.filter((e) => e.in === id).flatMap((e) => [e, ...(e.kind === 'folder' ? below(all, e.id) : [])])
}
/** The folders above something, outermost first. */
export function above(all: Entry[], e?: Entry): Entry[] {
  const up = e && all.find((x) => x.id === e.in)
  return up ? [...above(all, up), up] : []
}
export const inBin = (all: Entry[], e: Entry) => !!e.binned || above(all, e).some((x) => x.binned)
export const sizeOf = (all: Entry[], e: Entry) => (e.kind === 'folder' ? below(all, e.id).reduce((sum, x) => sum + (x.binned ? 0 : x.size), 0) : e.size)

/** Splits "Plan.pdf" into "Plan" and ".pdf". */
export const parts = (e: { name: string; kind?: string }) => {
  const dot = e.kind === 'folder' ? -1 : e.name.lastIndexOf('.')
  return dot > 0 ? [e.name.slice(0, dot), e.name.slice(dot)] as const : [e.name, ''] as const
}
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
export const taken = (at: string, name: string, not?: string) => files.get().find((e) => e.in === at && !e.binned && e.id !== not && same(e.name, name))
/** "Plan.pdf" becomes "Plan 2.pdf" when there is one already. */
export function freeName(at: string, e: { name: string; kind?: string }) {
  if (!taken(at, e.name)) return e.name
  const [base, end] = parts(e)
  let i = 2
  while (taken(at, `${base} ${i}${end}`)) i++
  return `${base} ${i}${end}`
}

export const rename = (id: string, name: string) => edit([id], () => ({ name }), tr('Renamed it'))
export const star = (ids: string[], on: boolean) => edit(ids, () => ({ star: on }))
export const bin = (ids: string[]) => edit(ids, () => ({ binned: today }), tr('Moved it to the bin'))
/** Goes back where it was, or to the top when that folder is gone. */
export const putBack = (ids: string[]) =>
  edit(ids, (e) => {
    const all = files.get()
    const home = above(all, e)
    const at = e.in === 'all' || (all.some((x) => x.id === e.in) && !home.some((x) => x.binned)) ? e.in : 'all'
    return { binned: undefined, in: at, name: freeName(at, e) }
  }, tr('Took it out of the bin'))
export function erase(ids: string[]) {
  const gone = new Set(ids.flatMap((id) => [id, ...below(files.get(), id).map((e) => e.id)]))
  for (const e of files.get()) if (gone.has(e.id) && e.url) URL.revokeObjectURL(e.url)
  files.set((all) => all.filter((e) => !gone.has(e.id)))
}
export function newFolder(at: string) {
  const id = newId()
  const name = freeName(at, { name: tr('New folder'), kind: 'folder' })
  add([{ id, name, kind: 'folder', in: at, size: 0, changed: rightNow(), by: me, people: [], log: [{ who: me, what: tr('Made it'), when: rightNow() }] }])
  return id
}
export function copy(ids: string[], to?: string) {
  const all = files.get()
  const fresh: Entry[] = []
  const twin = (e: Entry, at: string, name = e.name) => {
    const id = newId()
    fresh.push({ ...e, id, in: at, name, by: me, changed: rightNow(), star: false, people: [], link: false, from: undefined, log: [{ who: me, what: tr('Made this copy'), when: rightNow() }] })
    for (const x of all) if (x.in === e.id && !x.binned) twin(x, id)
  }
  for (const e of all) if (ids.includes(e.id)) twin(e, to ?? e.in, freeName(to ?? e.in, e))
  return { ids: fresh.map((e) => e.id), undo: add(fresh) }
}
export const share = (id: string, people: { who: string; can: Can }[], link: boolean) => edit([id], () => ({ people, link }))

/** Puts one thing in a folder. `over` is the one it replaces. */
export function move(id: string, to: string, name: string, over?: string) {
  const undoOver = over && bin([over])
  const undo = edit([id], () => ({ in: to, name }), tr('Moved it'))
  return () => {
    undo()
    if (undoOver) undoOver()
  }
}

export type Upload = { id: string; file: File; to: string; name: string; over?: string; done: number; state: 'going' | 'done' | 'failed'; error?: string }
export const uploads = createStore<Upload[]>([])
export const LIMIT = 100
const timers = new Map<string, ReturnType<typeof setInterval>>()
const set = (id: string, next: Partial<Upload>) => uploads.set((all) => all.map((u) => (u.id === id ? { ...u, ...next } : u)))

export function upload(file: File, to: string, name: string, over?: string) {
  const id = newId()
  const big = file.size > LIMIT * 1e6
  uploads.set((all) => [...all, { id, file, to, name, over, done: 0, state: big ? 'failed' : 'going', error: big ? tr('Over {LIMIT} MB, which is the most', { LIMIT }) : undefined }])
  if (!big) send(id)
}
/** Pretends to send. Swap the timer for a request to your server, and call `arrive` when it answers. */
export function send(id: string) {
  set(id, { state: 'going', done: 0, error: undefined })
  timers.set(id, setInterval(() => {
    const u = uploads.get().find((x) => x.id === id)
    if (!u) return stop(id)
    if (!navigator.onLine) {
      clearInterval(timers.get(id))
      return set(id, { state: 'failed', error: tr('No connection') })
    }
    if (u.done < 100) return set(id, { done: Math.min(100, u.done + 12) })
    clearInterval(timers.get(id))
    void arrive(u)
  }, 120))
}
export function stop(id: string) {
  clearInterval(timers.get(id))
  timers.delete(id)
  uploads.set((all) => all.filter((u) => u.id !== id))
}
async function arrive(u: Upload) {
  const kind = kindOf(u.name)
  const words = kind === 'text' ? await u.file.text() : undefined
  const made: Partial<Entry> = { size: u.file.size, changed: rightNow(), by: me, kind: kind === 'drawing' ? 'picture' : kind, url: URL.createObjectURL(u.file), words, rows: undefined, tile: undefined, invoice: undefined }
  if (u.over && files.get().some((e) => e.id === u.over)) edit([u.over], () => made, tr('Uploaded a new version'))
  else add([{ id: newId(), name: freeName(u.to, { name: u.name }), in: files.get().some((e) => e.id === u.to) ? u.to : 'all', people: [], log: [{ who: me, what: tr('Uploaded it'), when: rightNow() }], ...made } as Entry])
  set(u.id, { state: 'done', done: 100 })
}
