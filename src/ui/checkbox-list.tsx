import { Fieldset } from '@base-ui/react/fieldset'
import { MagnifyingGlassIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Checkbox } from './checkbox'
import { fieldBox } from './field'

export type Tick = { value: string; label: string; note?: string; /** Ticks with the same group sit under one heading. */ group?: string; disabled?: boolean }

type Props = {
  label: string
  options: Tick[]
  value: string[]
  onChange: (value: string[]) => void
  /** Adds a search box. Without it, one appears when there are more than ten. */
  search?: boolean
  /** Adds a tick that chooses everything in view. */
  all?: boolean
  columns?: 1 | 2 | 3
  hint?: string
  error?: string
  disabled?: boolean
  className?: string
}

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const wide = { 1: '', 2: '@md:grid-cols-2', 3: '@md:grid-cols-2 @2xl:grid-cols-3' }

/** Every choice in view with a tick, and a search when there are many. */
export function CheckboxList({ label, options, value, onChange, search = options.length > 10, all, columns = 1, hint, error, disabled, className }: Props) {
  const [words, setWords] = useState('')
  const id = useId()
  const parts = plain(words).split(/\s+/).filter(Boolean)
  const shown = options.filter((o) => parts.every((p) => plain(`${o.label} ${o.note ?? ''} ${o.group ?? ''}`).includes(p)))
  const free = shown.filter((o) => !o.disabled).map((o) => o.value)
  const on = free.filter((v) => value.includes(v)).length
  // Keeps the order of the list, whatever order people tick in.
  const write = (next: Set<string>) => onChange(options.filter((o) => next.has(o.value)).map((o) => o.value))
  const flip = (which: string[], add: boolean) => write(new Set(add ? [...value, ...which] : value.filter((v) => !which.includes(v))))
  const groups = [...Map.groupBy(shown, (o) => o.group ?? '')]
  const boxed = search || all
  return (
    <Fieldset.Root disabled={disabled} aria-describedby={hint || error ? id : undefined} className={cx('@container min-w-0', className)}>
      <Fieldset.Legend className="flex w-full items-baseline justify-between gap-3">
        <span className="font-[560]">{label}</span>
        {value.length > 0 && <span className="text-[0.8125rem] text-ink-2">{tr('{n} chosen', { n: value.length })}</span>}
      </Fieldset.Legend>
      <div className={cx('mt-2', boxed && 'overflow-clip', boxed && fieldBox(error, disabled))}>
        {search && (
          <div className="flex h-10 items-center gap-2 border-b border-line px-3 text-ink-3">
            <MagnifyingGlassIcon aria-hidden />
            <input type="search" aria-label={tr('Search {label}', { label })} placeholder={tr('Search')} value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-3" />
          </div>
        )}
        {all && shown.length > 0 && <div className="border-b border-line px-3 py-2"><Checkbox disabled={disabled} checked={on === free.length && on > 0} indeterminate={on > 0 && on < free.length} onCheckedChange={() => flip(free, on < free.length)}>{words ? tr('All that match') : tr('All of them')}</Checkbox></div>}
        <div className={cx(boxed && 'max-h-72 overflow-y-auto p-3')}>
          {groups.map(([group, items]) => (
            <div key={group} role={group ? 'group' : undefined} aria-label={group || undefined} className="not-first:mt-4">
              {group && <p aria-hidden className="mb-1.5 text-[0.8125rem] text-ink-2">{group}</p>}
              <div className={cx('grid gap-x-6 gap-y-2', wide[columns])}>
                {items.map((o) => (
                  <Checkbox key={o.value} disabled={disabled || o.disabled} aria-invalid={error ? true : undefined} checked={value.includes(o.value)} onCheckedChange={(add) => flip([o.value], add)}>
                    <span className="min-w-0"><span className="block">{o.label}</span>{o.note && <span className="block text-[0.8125rem] text-ink-2">{o.note}</span>}</span>
                  </Checkbox>
                ))}
              </div>
            </div>
          ))}
          <p role="status" className="text-ink-2 empty:hidden">{shown.length ? '' : tr('Nothing matches. Try fewer letters.')}</p>
        </div>
      </div>
      {(error ?? hint) && <p id={id} className={cx('mt-1.5 flex items-start gap-1.5 text-[0.8125rem]', error ? 'text-bad' : 'text-ink-3')}>{error && <WarningCircleIcon weight="fill" aria-hidden className="mt-0.75 shrink-0" />}{error ?? hint}</p>}
    </Fieldset.Root>
  )
}
