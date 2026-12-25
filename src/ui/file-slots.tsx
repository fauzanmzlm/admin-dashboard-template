import { CheckIcon } from '@phosphor-icons/react'
import { useEffect, useId, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { type Upload, type UploadRules, useUploads } from '@/lib/uploads'
import { Button } from './button'
import { ChooseButton, FileStatus, useDrop } from './file-drop'

export type Slot = { id: string; name: string; hint?: string; need?: boolean; /** When they differ from the rest. */ types?: string[]; saved?: UploadRules['saved'] }
type Props = Pick<UploadRules, 'types' | 'limit' | 'send'> & {
  label: string
  slots: Slot[]
  /** Marks what is still missing, once someone has tried to send the form. */
  tried?: boolean
  /** Gets every file that has arrived, by the id of its place. */
  onChange?: (files: Record<string, Upload | undefined>) => void
  className?: string
}

/** One place for each file you need, with a tick when it is there. */
export function FileSlots({ label, slots, tried, onChange, className, ...rules }: Props) {
  const [files, setFiles] = useState<Record<string, Upload | undefined>>(() => Object.fromEntries(slots.map((s) => [s.id, s.saved?.[0] && { ...s.saved[0], state: 'done' as const, done: 100 }])))
  const tell = useRef(onChange)
  tell.current = onChange
  const first = useRef(files)
  useEffect(() => {
    if (files !== first.current) tell.current?.(files)
  }, [files])
  const got = slots.filter((s) => files[s.id]).length
  return (
    <div role="group" aria-label={label} className={cx('w-full', className)}>
      <div className="flex items-baseline justify-between gap-3 pb-2"><p className="font-[560]">{label}</p><p role="status" className="text-[0.8125rem] text-ink-2">{tr('{got} of {n} added', { got, n: slots.length })}</p></div>
      <ul className="divide-y divide-line rounded-xl ring-1 ring-line soft:bg-panel">
        {slots.map((s) => <Place key={s.id} slot={s} {...rules} tried={tried} onFile={(f) => setFiles((now) => ({ ...now, [s.id]: f }))} />)}
      </ul>
    </div>
  )
}

function Place({ slot: s, tried, onFile, ...rules }: Pick<UploadRules, 'types' | 'limit' | 'send'> & { slot: Slot; tried?: boolean; onFile: (file?: Upload) => void }) {
  const types = s.types ?? rules.types
  const u = useUploads({ ...rules, types, saved: s.saved, onChange: (all) => onFile(all[0]) })
  const [over, drop] = useDrop(u.add)
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const one = u.items[0]
  const missing = tried && s.need && !one
  const problem = u.note ?? (missing ? tr('{name} is missing', { name: s.name }) : undefined)
  return (
    <li {...drop} className={cx('flex items-center gap-3 px-3.5 py-3 first:rounded-t-xl last:rounded-b-xl', over && 'bg-fill')}>
      <span aria-hidden className={cx('grid size-6 shrink-0 place-items-center rounded-full', one?.state === 'done' ? 'bg-good text-bg' : problem || one?.error ? 'border-[1.5px] border-bad' : 'border-[1.5px] border-dashed border-edge')}>{one?.state === 'done' && <CheckIcon size={13} weight="bold" />}</span>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className="flex flex-wrap items-baseline gap-x-2"><span className="font-[560]">{s.name}</span>{s.need && !one && <span className="text-[0.8125rem] text-ink-3">{tr('Required')}</span>}</p>
        {one ? <><p className="truncate">{one.name}</p><FileStatus item={one} /></> : !problem && <p id={id} className="text-[0.8125rem] text-ink-2">{s.hint ?? tr('{types}, up to {limit} MB', { types: types.join(', '), limit: rules.limit })}</p>}
        {problem && <p id={`${id}-wrong`} role={u.note ? 'alert' : undefined} className="text-[0.8125rem] text-bad">{problem}</p>}
      </div>
      <span className="flex shrink-0 flex-wrap justify-end gap-1.5">
        {one?.state === 'failed' && <Button look="secondary" size="small" onClick={() => void u.start(one)}>{tr('Try again')}</Button>}
        {one && <Button look="quiet" size="small" aria-label={`${one.state === 'going' ? tr('Stop') : tr('Remove')} ${one.name}`} onClick={() => { u.remove(one); input.current?.focus() }}>{one.state === 'going' ? tr('Stop') : tr('Remove')}</Button>}
        <ChooseButton ref={input} add={u.add} types={types} aria-label={s.name} aria-invalid={!!missing} aria-describedby={problem ? `${id}-wrong` : one ? undefined : id} className="h-8 px-2.5 text-[0.8125rem]">{one ? tr('Replace') : tr('Choose')}</ChooseButton>
      </span>
    </li>
  )
}
