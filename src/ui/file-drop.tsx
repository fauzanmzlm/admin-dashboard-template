import { ArrowClockwiseIcon, ImageIcon, PaperclipIcon, UploadSimpleIcon, WarningCircleIcon, XIcon } from '@phosphor-icons/react'
import { type ChangeEvent, type DragEvent, type ReactNode, type Ref, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { fileSize, type Upload, type UploadRules, type Uploads, useUploads } from '@/lib/uploads'
import { Button } from './button'
import { fieldBox } from './field'
import { FileArt, FileKind } from './file-kind'
import { PictureGrid } from './picture-grid'
import { Progress } from './progress'
import { NumberCell, NumberHead, Table } from './table'

type Look = 'box' | 'slim' | 'button' | 'grid' | 'cover' | 'table'
type Props = UploadRules & {
  /** What to add, as an instruction. */
  label: string
  look?: Look
  hint?: string
  /** Takes files dropped anywhere on the page, and pasted pictures. Use it on one field in a page. */
  anywhere?: boolean
  className?: string
}
type Part = { u: Uploads; label: string; types: string[]; limit: number; many?: boolean; input: Ref<HTMLInputElement>; focus: () => void }

const dashed = 'cursor-pointer border-[1.5px] border-dashed has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus'
export const edgeOf = (over: boolean) => (over ? 'border-ink bg-fill' : 'border-edge hover:bg-side')

const files = (n: number) => (n === 1 ? tr('1 file') : tr('{n} files', { n }))

/** What a place needs to take dropped files, and whether some are held over it. */
export function useDrop(add: (files: Iterable<File>) => void) {
  const [over, setOver] = useState(false)
  return [over, {
    onDragOver: (e: DragEvent) => { e.preventDefault(); setOver(true) },
    onDragLeave: () => setOver(false),
    onDrop: (e: DragEvent) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) },
  }] as const
}

/** The browser's own file field, out of sight. Put it in a label that looks like a button. */
export function FileInput({ add, types, ...rest }: { ref?: Ref<HTMLInputElement>; add: (files: Iterable<File>) => void; types: string[]; multiple?: boolean; 'aria-label': string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) {
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    add(e.target.files ?? [])
    // Lets someone choose the same file again.
    e.target.value = ''
  }
  return <input type="file" accept={types.join(',')} className="sr-only" onChange={pick} {...rest} />
}

/** Drop files, paste them or choose them. Each shows how far along it is, and can be stopped or tried again. */
export function FileDrop({ label, look = 'box', hint, anywhere, className, ...rules }: Props) {
  const u = useUploads(rules, look === 'box' || look === 'table')
  const input = useRef<HTMLInputElement>(null)
  const { types, limit, many } = rules
  const part: Part = { u, label, types, limit, many, input, focus: () => input.current?.focus() }
  const Looks = { box: Box, slim: Slim, button: Attach, grid: Grid, cover: Cover, table: Rows }[look]
  return (
    <div className={cx('relative grid w-full grid-cols-[minmax(0,1fr)] gap-3', className)} onPaste={anywhere ? undefined : (e) => { if (e.clipboardData.files.length) { e.preventDefault(); u.add(named(e.clipboardData.files)) } }}>
      <Looks {...part} hint={hint ?? tr('{types}, up to {limit} MB.{x}', { types: types.join(', '), limit, x: rules.most ? tr(' {most} files at most.', { most: rules.most }) : '' })} />
      {u.note && <p role="alert" className="flex items-start gap-1.5 text-[0.8125rem] text-bad"><WarningCircleIcon size={16} weight="fill" aria-hidden className="mt-px shrink-0" />{u.note}</p>}
      <Total u={u} later={rules.later} many={many} />
      {anywhere && <Anywhere label={label} add={u.add} />}
    </div>
  )
}

/** Pasted pictures are all called image.png, so each gets a name of its own. */
let pasted = 0
const named = (files: Iterable<File>) => [...files].map((f) => (/^image\.\w+$/.test(f.name) ? new File([f], tr('Pasted picture {x}.{name}', { x: ++pasted, name: f.name.split('.').pop() }), { type: f.type }) : f))

function Anywhere({ label, add }: { label: string; add: (files: Iterable<File>) => void }) {
  const [over, setOver] = useState(false)
  const latest = useRef(add)
  latest.current = add
  useEffect(() => {
    const enter = (e: globalThis.DragEvent) => { if (e.dataTransfer?.types.includes('Files')) setOver(true) }
    const paste = (e: ClipboardEvent) => {
      const data = e.clipboardData
      // Text copied from a spreadsheet brings a picture along. That one belongs to the field someone is in.
      if (!data?.files.length || data.types.includes('text/plain')) return
      e.preventDefault()
      latest.current(named(data.files))
    }
    addEventListener('dragenter', enter)
    addEventListener('paste', paste)
    return () => {
      removeEventListener('dragenter', enter)
      removeEventListener('paste', paste)
    }
  }, [])
  return over && createPortal(
    <div
      className="fixed inset-0 z-50 bg-bg/85 p-4"
      onDragOver={(e) => e.preventDefault()} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) }}
    >
      <div className="pointer-events-none grid size-full place-content-center justify-items-center gap-2 rounded-2xl border-2 border-dashed border-ink text-center">
        <UploadSimpleIcon size={32} aria-hidden /><p className="text-lg font-[560]">{tr('Drop it here')}</p><p className="text-ink-2">{label}</p>
      </div>
    </div>,
    document.body,
  )
}

/** One line for all the files, and the buttons when nothing is sent by itself. */
function Total({ u, later, many }: { u: Uploads; later?: boolean; many?: boolean }) {
  const sent = u.items.filter((i) => i.file && i.state !== 'wrong')
  const done = sent.filter((i) => i.state === 'done').length
  const going = sent.some((i) => i.state === 'going')
  if (going && sent.length > 1) return <Progress label={tr('All files')} value={sent.reduce((n, i) => n + i.done, 0) / sent.length} detail={tr('{done} of {n} uploaded', { done, n: sent.length })} />
  if (!later || !u.waiting.length || going) return null
  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={u.startAll}>{tr('Upload {x}', { x: many ? files(u.waiting.length) : tr('it') })}</Button>
      {many && <Button look="quiet" onClick={u.clear}>{tr('Clear these')}</Button>}
    </div>
  )
}

const words = (i: Upload) => i.error ?? [i.size ? fileSize(i.size) : '', i.state === 'waiting' ? tr('ready to upload') : i.file ? 'uploaded' : ''].filter(Boolean).join(', ')

/** How a file is doing: a bar while it goes, and words otherwise. */
export function FileStatus({ item: i }: { item: Upload }) {
  if (i.state === 'going') return <Progress hideLabel label={tr('Uploading {name}', { name: i.name })} value={i.done} />
  return <p role={i.error ? 'alert' : i.file ? 'status' : undefined} className={cx('text-[0.8125rem]', i.error ? 'text-bad' : 'text-ink-2')}>{words(i)}</p>
}

/** Try again, and stop or remove. */
function FileButtons({ item: i, u, focus }: { item: Upload; u: Uploads; focus: () => void }) {
  return (
    <span className="flex shrink-0">
      {i.state === 'failed' && <Button look="quiet" size="small" icon aria-label={tr('Try {name} again', { name: i.name })} onClick={() => void u.start(i)}><ArrowClockwiseIcon aria-hidden /></Button>}
      <Button look="quiet" size="small" icon aria-label={`${i.state === 'going' ? tr('Stop') : tr('Remove')} ${i.name}`} onClick={() => { u.remove(i); focus() }}><XIcon aria-hidden /></Button>
    </span>
  )
}

function List({ u, focus }: Pick<Part, 'u' | 'focus'>) {
  return u.items.length > 0 && (
    <ul aria-label={tr('Files')} className="divide-y divide-line rounded-xl ring-1 ring-line soft:bg-panel">
      {u.items.map((i) => (
        <li key={i.id} className="flex items-center gap-3 p-3">
          <FileArt name={i.name} picture={i.picture} />
          <div className="grid min-w-0 flex-1 gap-1"><p className="truncate font-[560]">{i.name}</p><FileStatus item={i} /></div>
          <FileButtons item={i} u={u} focus={focus} />
        </li>
      ))}
    </ul>
  )
}

function Box({ u, label, hint, types, many, input, focus }: Part & { hint: string }) {
  const [over, drop] = useDrop(u.add)
  const id = useId()
  return (
    <>
      <label {...drop} className={cx('grid justify-items-center gap-1 rounded-xl px-5 py-8 text-center', dashed, edgeOf(over))}>
        <UploadSimpleIcon size={22} aria-hidden className="mb-1 text-ink-2" />
        <span className="font-[560]">{label}</span>
        <span id={id} className="text-ink-2">{tr('Drop {x} here, or press to choose. {hint}', { x: many ? tr('files') : tr('a file'), hint })}</span>
        <FileInput ref={input} add={u.add} types={types} multiple={many} aria-label={label} aria-describedby={id} />
      </label>
      <List u={u} focus={focus} />
    </>
  )
}

const buttonLook = 'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg font-[560] whitespace-nowrap ring-1 ring-line ring-inset hover:bg-fill has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus'
/** A label that looks like a button and opens the files. */
export function ChooseButton({ children, className, ...rest }: { children: ReactNode; className?: string } & Parameters<typeof FileInput>[0]) {
  return <label className={cx('relative bg-panel', buttonLook, className ?? 'h-9 px-3.5')}>{children}<FileInput {...rest} /></label>
}

function Slim({ u, label, hint, types, many, input, focus }: Part & { hint: string }) {
  const [over, drop] = useDrop(u.add)
  const id = useId()
  const one = many ? undefined : u.items[0]
  const text = one?.name ?? (u.items.length ? files(u.items.length) : tr('No file chosen'))
  return (
    <>
      <div role="group" aria-label={label} className="grid gap-1.5">
        <p className="font-[560]">{label}</p>
        <div {...drop} className={cx('flex h-(--field) items-center gap-2 ps-3 pe-0.5', fieldBox(one?.error), over && 'bg-fill!')}>
          {one && <FileKind name={one.name} className="text-ink-2" />}
          <span className={cx('min-w-0 flex-1 truncate', !u.items.length && 'text-ink-3')}>{text}</span>
          {one && <FileButtons item={one} u={u} focus={focus} />}
          <ChooseButton ref={input} add={u.add} types={types} multiple={many} aria-label={label} aria-describedby={id} className="h-8 px-2.5 text-[0.8125rem]">{tr('Choose {x}', { x: many ? tr('files') : tr('file') })}</ChooseButton>
        </div>
        {one ? <FileStatus item={one} /> : <p className="text-[0.8125rem] text-ink-3">{hint}</p>}
        <span id={id} hidden>{hint}</span>
      </div>
      {many && <List u={u} focus={focus} />}
    </>
  )
}

function Attach({ u, label, hint, types, many, input, focus }: Part & { hint: string }) {
  const [over, drop] = useDrop(u.add)
  const id = useId()
  return (
    <div {...drop} className={cx('-m-1.5 flex flex-wrap items-center gap-2 rounded-xl p-1.5', over && 'bg-fill')}>
      <ChooseButton ref={input} add={u.add} types={types} multiple={many} aria-label={label} aria-describedby={id}><PaperclipIcon size={17} aria-hidden />{label}</ChooseButton>
      <span id={id} hidden>{hint}</span>
      {u.items.length > 0 && (
        <ul aria-label={tr('Files')} className="contents">
          {u.items.map((i) => (
            <li key={i.id} className={cx('relative flex h-9 max-w-full items-center gap-2 overflow-hidden rounded-lg ps-2 pe-0.5 ring-1 ring-inset', i.error ? 'bg-bad-fill ring-bad/40' : 'bg-side ring-line')}>
              <FileArt name={i.name} picture={i.picture} className="size-6 bg-transparent!" />
              <span className="max-w-40 truncate">{i.name}</span>
              {i.state === 'going' && <span role="progressbar" aria-label={tr('Uploading {name}', { name: i.name })} aria-valuenow={i.done} className="text-[0.8125rem] text-ink-2 tabular-nums">{i.done}%</span>}
              {i.error && <span role="alert" className="sr-only">{i.name}: {i.error}</span>}
              <FileButtons item={i} u={u} focus={focus} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Grid({ u, label, hint, types, many, input, focus }: Part & { hint: string }) {
  const [over, drop] = useDrop(u.add)
  const id = useId()
  return (
    <div role="group" aria-label={label} className="grid gap-2">
      <div><p className="font-[560]">{label}</p><p id={id} className="text-[0.8125rem] text-ink-3">{hint}</p></div>
      <PictureGrid items={u.items} onArrange={u.arrange} onTry={(i) => void u.start(i)} onRemove={(i) => { u.remove(i); focus() }}>
        {!u.full && (many || !u.items.length) && (
          <li>
            <label {...drop} className={cx('grid aspect-square place-content-center justify-items-center gap-1 rounded-xl text-ink-2', dashed, edgeOf(over))}>
              <ImageIcon size={22} aria-hidden />
              <span className="text-[0.8125rem]">{tr('Add')}</span>
              <FileInput ref={input} add={u.add} types={types} multiple={many} aria-label={label} aria-describedby={id} />
            </label>
          </li>
        )}
      </PictureGrid>
    </div>
  )
}

function Cover({ u, label, hint, types, input, focus }: Part & { hint: string }) {
  const [over, drop] = useDrop(u.add)
  const id = useId()
  const one = u.items[0]
  if (!one)
    return (
      <label {...drop} className={cx('grid aspect-[3/1] min-h-36 w-full place-content-center justify-items-center gap-1 rounded-xl px-5 text-center', dashed, edgeOf(over))}>
        <ImageIcon size={24} aria-hidden className="mb-1 text-ink-2" />
        <span className="font-[560]">{label}</span>
        <span id={id} className="text-ink-2">{hint}</span>
        <FileInput ref={input} add={u.add} types={types} aria-label={label} aria-describedby={id} />
      </label>
    )
  return (
    <div role="group" aria-label={label} className="grid gap-2">
      <div {...drop} className={cx('relative aspect-[3/1] min-h-36 w-full overflow-hidden rounded-xl ring-1', over ? 'ring-2 ring-ink' : 'ring-line')}>
        {one.picture ? <img src={one.picture} alt={one.name} className="size-full object-cover" /> : <span className="grid size-full place-items-center bg-fill text-ink-2"><FileKind name={one.name} size={32} /></span>}
        <span className="absolute end-3 top-3 flex gap-2">
          <ChooseButton ref={input} add={u.add} types={types} aria-label={tr('Change {name}', { name: one.name })}>{tr('Change')}</ChooseButton>
          <Button look="secondary" aria-label={tr('Remove {name}', { name: one.name })} onClick={() => { u.remove(one); requestAnimationFrame(focus) }}>{tr('Remove')}</Button>
        </span>
        {one.state === 'going' && <span className="absolute inset-x-3 bottom-3 rounded-lg bg-panel p-2.5"><FileStatus item={one} /></span>}
      </div>
      {one.state !== 'going' && <div className="flex items-center gap-2"><span className="truncate">{one.name}</span><FileStatus item={one} />{one.state === 'failed' && <Button look="secondary" size="small" onClick={() => void u.start(one)}>{tr('Try again')}</Button>}</div>}
    </div>
  )
}

function Rows({ u, label, hint, types, many, input, focus }: Part & { hint: string }) {
  const [over, drop] = useDrop(u.add)
  const id = useId()
  return (
    <>
      <label {...drop} className={cx('flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-3', dashed, edgeOf(over))}>
        <UploadSimpleIcon size={18} aria-hidden className="text-ink-2" />
        <span className="font-[560]">{label}</span>
        <span id={id} className="text-ink-2">{hint}</span>
        <FileInput ref={input} add={u.add} types={types} multiple={many} aria-label={label} aria-describedby={id} />
      </label>
      {u.items.length > 0 && (
        <Table caption={tr('Files for {label}', { label: label.toLowerCase() })}>
          <thead><tr><th scope="col">{tr('Name')}</th><NumberHead>{tr('Size')}</NumberHead><th scope="col">{tr('Status')}</th><th scope="col"><span className="sr-only">{tr('Actions')}</span></th></tr></thead>
          <tbody className="[&_td]:align-middle!">
            {u.items.map((i) => (
              <tr key={i.id}>
                <td className="max-w-64 min-w-44"><span className="flex items-center gap-3"><FileArt name={i.name} picture={i.picture} className="size-8" /><span className="truncate font-[560]">{i.name}</span></span></td>
                <NumberCell className="whitespace-nowrap">{i.size ? fileSize(i.size) : ''}</NumberCell>
                <td className="w-2/5 min-w-40">{i.state === 'going' ? <FileStatus item={i} /> : <span role={i.error ? 'alert' : undefined} className={i.error ? 'text-bad' : 'text-ink-2'}>{i.error ?? { waiting: tr('Ready to upload'), done: tr('Uploaded'), failed: '', wrong: '' }[i.state]}</span>}</td>
                <td className="w-px"><span className="flex justify-end"><FileButtons item={i} u={u} focus={focus} /></span></td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  )
}
