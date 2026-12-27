import { useEffect, useRef, useState } from 'react'
import { locale, tr } from '@/lib/i18n'

/** A file that is on your server already. */
export type SavedFile = { id: string; name: string; size?: number; picture?: string }
export type Upload = SavedFile & { file?: File; state: 'waiting' | 'going' | 'done' | 'failed' | 'wrong'; done: number; error?: string }

export type UploadRules = {
  /** Endings that are allowed, such as ['.png', '.pdf']. */
  types: string[]
  /** The largest file, in megabytes. */
  limit: number
  many?: boolean
  /** The most files, together with those that are there already. */
  most?: number
  /** Files that are there already, such as on a page to edit something. */
  saved?: SavedFile[]
  /** Waits for a button before anything is sent. */
  later?: boolean
  /** Sends one file. Call `progress` with 0 to 100, and throw when it fails. Without it, files stay in the browser. */
  send?: (file: File, progress: (percent: number) => void, signal: AbortSignal) => Promise<void>
  /** Gets the files that have arrived, in order, whenever that changes. */
  onChange?: (files: Upload[]) => void
}

export const fileSize = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`)
const either = new Intl.ListFormat(locale, { type: 'disjunction' })
export const said = (types: string[]) => either.format(types)

/** Says what is wrong with a file, or nothing when it is fine. */
export function refuse(file: Pick<File, 'name' | 'size'>, { types, limit }: Pick<UploadRules, 'types' | 'limit'>) {
  if (!types.some((t) => file.name.toLowerCase().endsWith(t))) return tr('Choose a {types} file', { types: said(types) })
  if (file.size > limit * 1e6) return tr('This is {size}. The most is {limit} MB.', { size: fileSize(file.size), limit })
}

/** Splits new files into those to take and what to say about the rest. Knows a file by its name and size. */
export function sift<F extends Pick<File, 'name' | 'size'>>(files: F[], have: { name: string; size?: number }[], rules: UploadRules) {
  const fresh: F[] = []
  const twice: F[] = []
  for (const f of files) ([...have, ...fresh].some((h) => h.name === f.name && h.size === f.size) ? twice : fresh).push(f)
  const room = rules.many ? (rules.most ?? Number.POSITIVE_INFINITY) - have.length : 1
  const over = Math.max(0, fresh.length - Math.max(0, room))
  const notes = [
    twice.length === 1 ? tr('{name} is here already.', { name: twice[0]?.name }) : twice.length ? tr('{n} files are here already.', { n: twice.length }) : '',
    over ? (rules.many ? tr(over === 1 ? '{most} files is the most, so {over} was left out.' : '{most} files is the most, so {over} were left out.', { most: rules.most, over }) : tr('Only one file fits here, so the first was taken.')) : '',
  ].filter(Boolean)
  return { fresh: fresh.slice(0, fresh.length - over), notes }
}

/** Holds the files of an upload field, and sends them. `rows` keeps refused files in the list, for looks that have room to say why. */
export function useUploads(rules: UploadRules, rows = false) {
  const { many, later, saved, send, onChange } = rules
  const [items, setItems] = useState<Upload[]>(() => (saved ?? []).map((s) => ({ ...s, state: 'done', done: 100 })))
  const [note, setNote] = useState<string>()
  const stops = useRef(new Map<string, AbortController>())
  const latest = useRef(items)
  latest.current = items

  // Stops what is still going when the page closes. Pictures that arrived are kept, because the page may still show them.
  useEffect(() => {
    const going = stops.current
    return () => {
      for (const s of going.values()) s.abort()
      for (const i of latest.current) if (i.file && i.picture && i.state !== 'done') URL.revokeObjectURL(i.picture)
    }
  }, [])

  const tell = useRef(onChange)
  tell.current = onChange
  const ready = items.filter((i) => i.state === 'done').map((i) => i.id).join()
  const told = useRef(ready)
  useEffect(() => {
    if (told.current === ready) return
    told.current = ready
    tell.current?.(latest.current.filter((i) => i.state === 'done'))
  }, [ready])

  const change = (id: string, part: Partial<Upload>) => setItems((all) => all.map((i) => (i.id === id ? { ...i, ...part } : i)))
  const start = async ({ id, file }: Upload) => {
    if (!file) return
    if (!send) return change(id, { state: 'done', done: 100 })
    const stop = new AbortController()
    stops.current.set(id, stop)
    change(id, { state: 'going', done: 0, error: undefined })
    try {
      await send(file, (done) => change(id, { done }), stop.signal)
      change(id, { state: 'done', done: 100 })
    } catch {
      if (!stop.signal.aborted) change(id, { state: 'failed', error: tr('It didn\'t upload. Check your connection.') })
    } finally {
      stops.current.delete(id)
    }
  }
  const letGo = (item: Upload) => {
    stops.current.get(item.id)?.abort()
    if (item.file && item.picture) URL.revokeObjectURL(item.picture)
  }
  const add = (files: Iterable<File>) => {
    const list = [...files]
    if (!list.length) return
    const { fresh, notes } = sift(list, many ? items.filter((i) => i.state !== 'wrong') : [], rules)
    const next = fresh.map((file): Upload => {
      const error = refuse(file, rules)
      return { id: crypto.randomUUID(), name: file.name, size: file.size, file, done: 0, error, state: error ? 'wrong' : 'waiting', picture: !error && file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined }
    })
    const good = next.filter((i) => rows || i.state !== 'wrong')
    for (const i of next) if (!rows && i.error) notes.push(tr('{name} wasn\'t added. {error}{x}', { name: i.name, error: i.error, x: i.error.endsWith('.') ? '' : '.' }))
    setNote(notes.join(' ') || undefined)
    if (!good.length) return
    if (!many) items.forEach(letGo)
    setItems(many ? [...items, ...good] : good)
    if (!later) for (const i of good) if (i.state === 'waiting') void start(i)
  }
  const waiting = items.filter((i) => i.state === 'waiting' || i.state === 'failed')
  return {
    items, note, add, start, waiting,
    startAll: () => { for (const i of waiting) void start(i) },
    remove: (item: Upload) => { letGo(item); setNote(undefined); setItems((all) => all.filter((i) => i.id !== item.id)) },
    /** Takes off what hasn't been sent. Files that arrived stay. */
    clear: () => { items.filter((i) => i.state !== 'done').forEach(letGo); setNote(undefined); setItems((all) => all.filter((i) => i.state === 'done')) },
    arrange: (next: Upload[]) => setItems(next),
    full: !!many && items.length >= (rules.most ?? Number.POSITIVE_INFINITY),
  }
}
export type Uploads = ReturnType<typeof useUploads>
