import { ArrowClockwiseIcon, FileIcon, UploadSimpleIcon, XIcon } from '@phosphor-icons/react'
import { useEffect, useId, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { Button } from './button'
import { Progress } from './progress'

type Item = { id: number; file: File; picture?: string; done: number; error?: string; stop?: AbortController }

type Props = {
  label: string
  /** Endings that are allowed, such as ['.png', '.pdf']. */
  types: string[]
  /** The largest file, in megabytes. */
  limit: number
  many?: boolean
  /** Sends one file. Call `progress` with 0 to 100, and throw when it fails. */
  send: (file: File, progress: (percent: number) => void, signal: AbortSignal) => Promise<void>
  className?: string
}

const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`)

const either = new Intl.ListFormat('en-GB', { type: 'disjunction' })

/** Drop files or choose them. Each shows how far along it is, and can be stopped or tried again. */
export function FileDrop({ label, types, limit, many, send, className }: Props) {
  const [items, setItems] = useState<Item[]>([])
  const [over, setOver] = useState(false)
  const count = useRef(0)
  const latest = useRef(items)
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    latest.current = items
  }, [items])
  // Stops what is still going, and frees the pictures, when the page closes.
  useEffect(() => () => {
    for (const i of latest.current) {
      i.stop?.abort()
      if (i.picture) URL.revokeObjectURL(i.picture)
    }
  }, [])

  const change = (key: number, part: Partial<Item>) => setItems((all) => all.map((i) => (i.id === key ? { ...i, ...part } : i)))
  const start = async (key: number, file: File) => {
    const stop = new AbortController()
    change(key, { done: 0, error: undefined, stop })
    try {
      await send(file, (done) => change(key, { done }), stop.signal)
      change(key, { done: 100, stop: undefined })
    } catch {
      if (!stop.signal.aborted) change(key, { error: "It didn't upload. Check your connection.", stop: undefined })
    }
  }
  const add = (files: Iterable<File>) => {
    const fresh = [...files].slice(0, many ? undefined : 1).map((file): Item => {
      const right = types.some((t) => file.name.toLowerCase().endsWith(t))
      const wrong = !right ? `Choose a ${either.format(types)} file` : file.size > limit * 1e6 ? `This is ${size(file.size)}. The most is ${limit} MB.` : undefined
      const picture = right && file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined
      return { id: ++count.current, file, done: 0, error: wrong, picture }
    })
    if (!many) for (const i of items) drop(i)
    setItems((all) => (many ? [...all, ...fresh] : fresh))
    for (const i of fresh) if (!i.error) void start(i.id, i.file)
  }
  const drop = (item: Item) => {
    item.stop?.abort()
    if (item.picture) URL.revokeObjectURL(item.picture)
    setItems((all) => all.filter((i) => i.id !== item.id))
  }

  return (
    <div className={cx('grid w-full gap-3', className)}>
      <label
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          add(e.dataTransfer.files)
        }}
        className={cx('grid cursor-pointer justify-items-center gap-1 rounded-xl border-[1.5px] border-dashed px-5 py-8 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus', over ? 'border-ink bg-fill' : 'border-edge hover:bg-side')}
      >
        <UploadSimpleIcon size={22} aria-hidden className="mb-1 text-ink-2" />
        <span className="font-[560]">{label}</span>
        <span id={id} className="text-ink-2">Drop {many ? 'files' : 'a file'} here, or press to choose. {types.join(', ')}, up to {limit} MB.</span>
        <input
          ref={input}
          type="file"
          multiple={many}
          accept={types.join(',')}
          aria-label={label}
          aria-describedby={id}
          className="sr-only"
          onChange={(e) => {
            add(e.target.files ?? [])
            // Lets someone choose the same file again.
            e.target.value = ''
          }}
        />
      </label>
      {items.length > 0 && (
        <ul aria-label="Files" className="divide-y divide-line rounded-xl ring-1 ring-line">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-3 p-3">
              {i.picture ? <img src={i.picture} alt="" className="size-10 rounded-md object-cover" /> : <span className="grid size-10 place-items-center rounded-md bg-fill text-ink-2"><FileIcon size={18} aria-hidden /></span>}
              <div className="grid min-w-0 flex-1 gap-1">
                <p className="truncate font-[560]">{i.file.name}</p>
                {i.stop ? (
                  <Progress hideLabel label={`Uploading ${i.file.name}`} value={i.done} />
                ) : (
                  <p role={i.error ? 'alert' : 'status'} className={cx('text-[0.8125rem]', i.error ? 'text-bad' : 'text-ink-2')}>{i.error ?? `${size(i.file.size)}, uploaded`}</p>
                )}
              </div>
              {i.error?.startsWith('It') && <Button look="quiet" size="small" icon aria-label={`Try ${i.file.name} again`} onClick={() => void start(i.id, i.file)}><ArrowClockwiseIcon aria-hidden /></Button>}
              <Button
                look="quiet"
                size="small"
                icon
                aria-label={`${i.stop ? 'Stop' : 'Remove'} ${i.file.name}`}
                onClick={() => {
                  drop(i)
                  input.current?.focus()
                }}
              >
                <XIcon aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
