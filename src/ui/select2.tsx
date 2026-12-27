import { Combobox as Base } from '@base-ui/react/combobox'
import { CaretDownIcon, CheckIcon, CircleNotchIcon, MagnifyingGlassIcon, PlusIcon, XIcon } from '@phosphor-icons/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Dialog } from './dialog'
import { FieldFrame, fieldBox, type FieldLook } from './field'

export type Pick2 = {
  value: string
  label: string
  /** A second line, which search looks through too. */
  note?: string
  art?: ReactNode
  /** Choices with the same group sit under one heading. */
  group?: string
  disabled?: boolean
}
/** One page of answers from a server. `more` says there is another page. */
export type Found = { options: Pick2[]; more?: boolean }

type Common = FieldLook & {
  label: string
  /** The choices, when you have them all. */
  options?: Pick2[]
  /** Asks a server instead. Called again for each page, counting from 1. */
  load?: (words: string, page: number, signal: AbortSignal) => Promise<Found>
  /** How many letters to type before asking the server. */
  least?: number
  /** Lets people add what isn't there. Returns the new choice, or nothing to refuse it. */
  create?: (words: string) => Pick2 | undefined
  /** Adds a last choice that opens a small form. Call `done` with the new choice, or with nothing to go back. */
  form?: { label: string; show: (words: string, done: (made?: Pick2) => void) => ReactNode }
  placeholder?: string
  /** Said when nothing matches. */
  none?: string
  /** Sends the value along with a form. */
  name?: string
  hint?: string
  error?: string
  disabled?: boolean
  hideLabel?: boolean
  className?: string
}
type Group = { value: string; items: Pick2[] }

const NEW = '\u0000new'
/** Ignores capitals and accents, so "malmo" finds Da Nang. */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const same = (a: Pick2, b: Pick2) => a.value === b.value

/** Finds the choices for what someone typed, here or on a server. */
function useChoices({ options, load, least = 0, create, form, none = tr('Nothing matches. Try fewer letters.') }: Common, words: string, open: boolean) {
  const typed = words.trim()
  const [found, setFound] = useState<Found & { for?: string }>({ options: [] })
  const [page, setPage] = useState(1)
  const [state, setState] = useState<'ready' | 'busy' | 'failed'>('ready')
  const [attempt, setAttempt] = useState(0)
  // Kept in a ref, so a new function on each render doesn't ask the server again.
  const ask = useRef(load)
  useEffect(() => {
    ask.current = load
  })
  const remote = !!load
  const short = remote && typed.length < least

  useEffect(() => setPage(1), [typed])
  useEffect(() => {
    if (!remote || !open || short) return
    const stop = new AbortController()
    setState('busy')
    // Waits for a pause in the typing before the first page.
    const timer = setTimeout(() => {
      ask.current?.(typed, page, stop.signal).then(
        (next) => {
          if (stop.signal.aborted) return
          setFound((old) => ({ ...next, for: typed, options: page > 1 && old.for === typed ? [...old.options, ...next.options.filter((o) => !old.options.some((x) => same(x, o)))] : next.options }))
          setState('ready')
        },
        () => !stop.signal.aborted && setState('failed'),
      )
    }, page === 1 ? 250 : 0)
    return () => {
      clearTimeout(timer)
      stop.abort()
    }
  }, [remote, open, short, typed, page, attempt])

  const parts = plain(typed).split(/\s+/).filter(Boolean)
  const failed = remote && !short && state === 'failed'
  const list = short || (failed && page === 1) ? [] : remote ? found.options : (options ?? []).filter((o) => parts.every((p) => plain(`${o.label} ${o.note ?? ''}`).includes(p)))
  const waiting = remote && !short && (state === 'busy' || (state === 'ready' && open && found.for !== typed))
  const exists = [...list, ...(options ?? [])].some((o) => plain(o.label) === plain(typed))
  const groups: Group[] = [...Map.groupBy(list, (o) => o.group ?? '')].map(([value, items]) => ({ value, items }))
  if (form) groups.push({ value: NEW, items: [{ value: NEW, label: form.label, note: typed && !exists ? tr('Starts with “{typed}”', { typed }) : undefined }] })
  else if (create && typed && !exists && !waiting) groups.push({ value: NEW, items: [{ value: NEW, label: typed }] })

  const missing = least - typed.length
  const status = short ? tr('Type {missing} more {x}', { missing, x: missing === 1 ? tr('letter') : tr('letters') }) : waiting && page === 1 ? tr('Searching') : failed && page === 1 ? tr('The search did not work.') : !list.length && (form || !groups.length) ? none : undefined
  return {
    groups, status, waiting,
    retry: failed ? () => setAttempt((n) => n + 1) : undefined,
    more: remote && found.more && state === 'ready' && found.for === typed ? () => setPage((n) => n + 1) : undefined,
    loadingMore: waiting && page > 1,
    moreFailed: failed && page > 1,
  }
}

function List({ choices, limit, full, form }: { form?: boolean; choices: ReturnType<typeof useChoices>; limit?: string; full?: (o: Pick2) => boolean }) {
  const { status, waiting, retry, more, loadingMore, moreFailed } = choices
  return (
    <div
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1"
      onScroll={(e) => {
        const box = e.currentTarget
        if (more && box.scrollHeight - box.scrollTop - box.clientHeight < 80) more()
      }}
    >
      <Base.Status>
        {(limit ?? status) && (
          <span className="flex min-h-9 items-center gap-2 px-2.5 text-ink-2">
            {waiting && <CircleNotchIcon aria-hidden className="animate-spin" />}
            {limit ?? status}
          </span>
        )}
      </Base.Status>
      <Base.List>
        {(group: Group) => (
          <Base.Group key={group.value} items={group.items} className="not-first:mt-1">
            {group.value && group.value !== NEW && <Base.GroupLabel className="px-2.5 pt-2 pb-1 text-[0.8125rem] text-ink-2">{group.value}</Base.GroupLabel>}
            <Base.Collection>
              {(o: Pick2) => (
                <Base.Item key={o.value} value={o} disabled={o.disabled || full?.(o)} className="flex min-h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 outline-none data-disabled:opacity-45 data-highlighted:bg-fill">
                  {o.value === NEW ? <PlusIcon aria-hidden /> : o.art}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{o.value === NEW && !form ? tr('Add “{label}”', { label: o.label }) : o.label}</span>
                    {o.note && <span className="block truncate text-[0.8125rem] text-ink-2">{o.note}</span>}
                  </span>
                  <Base.ItemIndicator><CheckIcon weight="bold" aria-hidden /></Base.ItemIndicator>
                </Base.Item>
              )}
            </Base.Collection>
          </Base.Group>
        )}
      </Base.List>
      {moreFailed && <p role="alert" className="px-2.5 pt-2 pb-1 text-ink-2">{tr('The rest did not load.')}</p>}
      {retry && <button type="button" onClick={retry} className="mx-2.5 mb-2 rounded font-[560] underline underline-offset-4">{tr('Try again')}</button>}
      {loadingMore && <p className="flex min-h-9 items-center gap-2 px-2.5 text-ink-2"><CircleNotchIcon aria-hidden className="animate-spin" />{tr('Loading more')}</p>}
    </div>
  )
}

const popup = 'pop-motion flex max-h-[min(var(--available-height),22rem)] w-(--anchor-width) min-w-56 flex-col overflow-hidden rounded-xl bg-pop shadow-pop outline-none'

/** Shows what is chosen. Opening it gives a search box above the list. */
export function Select2({ value, onChange, placeholder = tr('Choose one'), name, ...rest }: Common & { value?: Pick2; onChange: (value?: Pick2) => void }) {
  const [words, setWords] = useState('')
  const [open, setOpen] = useState(false)
  const [making, setMaking] = useState<string>()
  const trigger = useRef<HTMLButtonElement>(null)
  const choices = useChoices(rest, words, open)
  const { label, hint, error, good, mark, size, disabled, hideLabel, className, form } = rest
  const made = (next?: Pick2) => {
    if (next) onChange(next)
    setMaking(undefined)
    trigger.current?.focus()
  }
  return (
    <>
    <Base.Root
      name={name}
      items={choices.groups}
      filter={null}
      value={value ?? null}
      onValueChange={(o: Pick2 | null) => o?.value === NEW && form ? setMaking(words.trim()) : onChange(o?.value === NEW ? (rest.create?.(o.label) ?? value) : (o ?? undefined))}
      inputValue={words}
      onInputValueChange={setWords}
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setWords('')
      }}
      isItemEqualToValue={same}
      disabled={disabled}
      autoHighlight
    >
      <FieldFrame {...{ label, hint, error, good, mark, size, disabled, hideLabel, className }}>
        <div className={cx('relative flex h-(--field) items-center', fieldBox(error, disabled, good ? 'good' : undefined))}>
          <Base.Trigger ref={trigger} className={cx('flex h-full min-w-0 flex-1 items-center gap-2.5 rounded-lg ps-3 text-start outline-none', value ? 'pe-18' : 'pe-10')}>
            {value?.art}
            <span className={cx('truncate', !value && 'text-ink-3')}>{value?.label ?? placeholder}</span>
            <CaretDownIcon aria-hidden className={cx('absolute end-3 text-ink-3 transition-transform duration-150', open && 'rotate-180')} />
          </Base.Trigger>
          {value && !disabled && <button type="button" aria-label={tr('Clear {label}', { label })} onClick={() => onChange(undefined)} className="absolute end-9 grid size-[calc(var(--field)-0.5rem)] place-items-center rounded-md hover:bg-fill"><XIcon aria-hidden /></button>}
        </div>
      </FieldFrame>
      <Base.Portal>
        <Base.Positioner sideOffset={6} className="z-50 outline-none">
          <Base.Popup aria-label={label} className={popup}>
            <div className="flex h-11 shrink-0 items-center gap-2 border-b border-line px-3.5">
              <MagnifyingGlassIcon aria-hidden className="shrink-0 text-ink-3" />
              <Base.Input aria-label={tr('Search {label}', { label })} placeholder={tr('Search')} className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-3" />
            </div>
            <List choices={choices} form={!!form} />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
    {form && <Dialog open={making !== undefined} onOpenChange={(o) => !o && made()} title={form.label}>{making !== undefined && form.show(making, made)}</Dialog>}
    </>
  )
}

/** Holds several, each with its own remove button. The list stays open while people choose. */
export function Select2Many({ value, onChange, most, placeholder, name, ...rest }: Omit<Common, 'form'> & { value: Pick2[]; onChange: (value: Pick2[]) => void; /** The most people can choose. */ most?: number }) {
  const [words, setWords] = useState('')
  const [open, setOpen] = useState(false)
  const choices = useChoices(rest, words, open)
  const { label, hint, error, good, mark, size, disabled, hideLabel, className } = rest
  const full = most !== undefined && value.length >= most
  return (
    <Base.Root
      multiple
      name={name}
      items={choices.groups}
      filter={null}
      value={value}
      onValueChange={(all: Pick2[]) => {
        const next = all.flatMap((o) => (o.value === NEW ? (rest.create?.(o.label) ?? []) : o))
        if (most !== undefined && next.length > most) return
        onChange(next.filter((o, i) => next.findIndex((x) => same(x, o)) === i))
        setWords('')
      }}
      inputValue={words}
      onInputValueChange={setWords}
      open={open}
      onOpenChange={(next, details) => {
        if (!next && details.reason === 'item-press') return details.cancel()
        setOpen(next)
        if (!next) setWords('')
      }}
      isItemEqualToValue={same}
      disabled={disabled}
      autoHighlight
    >
      <FieldFrame {...{ label, hint, error, good, mark, size, disabled, hideLabel, className }}>
        <Base.InputGroup className={cx('min-h-(--field) cursor-text p-1', fieldBox(error, disabled, good ? 'good' : undefined))}>
          <Base.Chips aria-label={value.length ? tr('Chosen for {label}', { label }) : undefined} className="flex flex-wrap items-center gap-1">
            {value.map((o) => (
              <Base.Chip key={o.value} aria-label={o.label} className="flex h-[calc(var(--field)-0.5rem)] max-w-full items-center gap-1.5 rounded-md bg-fill ps-2 outline-none focus-within:bg-fill-strong data-highlighted:bg-fill-strong">
                {o.art}
                <span className="truncate">{o.label}</span>
                <Base.ChipRemove aria-label={tr('Remove {label}', { label: o.label })} className="grid size-[calc(var(--field)-0.5rem)] place-items-center rounded-md hover:bg-fill-strong"><XIcon size={12} aria-hidden /></Base.ChipRemove>
              </Base.Chip>
            ))}
            <Base.Input placeholder={value.length ? undefined : placeholder} className="h-[calc(var(--field)-0.5rem)] min-w-24 flex-1 bg-transparent px-2 outline-none placeholder:text-ink-3" />
            {value.length > 1 && !disabled && <button type="button" aria-label={tr('Clear {label}', { label })} onClick={() => onChange([])} className="grid size-[calc(var(--field)-0.5rem)] place-items-center rounded-md hover:bg-fill"><XIcon aria-hidden /></button>}
          </Base.Chips>
        </Base.InputGroup>
      </FieldFrame>
      <Base.Portal>
        <Base.Positioner sideOffset={6} className="z-50 outline-none">
          <Base.Popup aria-label={label} className={popup}>
            <List choices={choices} limit={full ? tr('{most} is the most. Take one away to change it.', { most }) : undefined} full={full ? (o) => !value.some((v) => same(v, o)) : undefined} />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
