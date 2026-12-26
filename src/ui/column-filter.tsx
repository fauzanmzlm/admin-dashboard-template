import { FunnelIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { cx } from '@/lib/cx'
import { type Filter, type Filters, sayFilter, tidy } from '@/lib/filters'
import { tr } from '@/lib/i18n'
import { Badge } from './badge'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { DateField } from './date-field'
import { TextField } from './field'
import { PopBox } from './popover'

export type FilterColumn = { id: string; header: string; filter?: Filter['kind']; write?: (value: string | number) => string }
type Props = {
  column: FilterColumn
  value?: Filter
  onChange: (value?: Filter) => void
  /** What a choice filter offers, and how many rows have it. */
  choices: () => [value: string, rows: number][]
  /** Shows the name of the column too, for places without headings. */
  named?: boolean
}

/** The funnel in a heading. Its box changes with what the column holds. */
export function ColumnFilter({ column, value, onChange, choices, named }: Props) {
  const [open, setOpen] = useState(false)
  const { header, filter: kind } = column
  if (!kind) return null
  const ask = (f: Filter) => onChange(tidy(f))
  const label = value ? tr('Filter {header}, on', { header }) : tr('Filter {header}', { header })
  return (
    <PopBox
      label={tr('Filter {header}', { header })}
      align={named ? 'start' : 'end'}
      open={open}
      onOpenChange={setOpen}
      trigger={
        named
          ? <Button look="secondary" size="small" aria-label={label} className={cx(value && 'ring-ink!')}><FunnelIcon weight={value ? 'fill' : 'regular'} aria-hidden />{header}</Button>
          : <Button look="quiet" size="small" icon aria-label={label} className={cx('-my-1 h-7!', value ? 'text-ink' : 'text-ink-3!')}><FunnelIcon weight={value ? 'fill' : 'regular'} aria-hidden /></Button>
      }
    >
      <div className="grid w-60 gap-3">
        {kind === 'words' && <TextField autoFocus label={tr('{header} has', { header })} autoComplete="off" value={value?.kind === 'words' ? value.words : ''} onValueChange={(words) => ask({ kind, words })} onKeyDown={(e) => e.key === 'Enter' && setOpen(false)} />}
        {kind === 'number' && <Numbers focus header={header} value={value?.kind === 'number' ? value : { kind }} onChange={ask} />}
        {kind === 'date' && (
          <>
            <DateField label={tr('From')} value={value?.kind === 'date' ? value.from : undefined} onChange={(from) => ask({ kind, to: value?.kind === 'date' ? value.to : undefined, from })} />
            <DateField label={tr('To')} value={value?.kind === 'date' ? value.to : undefined} onChange={(to) => ask({ kind, from: value?.kind === 'date' ? value.from : undefined, to })} />
          </>
        )}
        {kind === 'choice' && (
          <fieldset className="-m-1 grid max-h-64 overflow-y-auto p-1">
            <legend className="mb-1.5 font-[560]">{header}</legend>
            {choices().map(([choice, rows]) => {
              const any = value?.kind === 'choice' ? value.any : []
              return (
                <Checkbox key={choice} checked={any.includes(choice)} onCheckedChange={(on) => ask({ kind, any: on ? [...any, choice] : any.filter((a) => a !== choice) })}>
                  <span className="flex-1 py-1.5">{column.write?.(choice) ?? tr(choice)}</span>
                  <span className="text-ink-2">{rows}</span>
                </Checkbox>
              )
            })}
          </fieldset>
        )}
        <div className="flex justify-between">
          <Button look="quiet" size="small" className="-ms-2.5" disabled={!value} onClick={() => { onChange(); setOpen(false) }}>{tr('Clear')}</Button>
          <Button look="secondary" size="small" onClick={() => setOpen(false)}>{tr('Done')}</Button>
        </div>
      </div>
    </PopBox>
  )
}

/** Two numbers to stay between. `onWrong` tells when what is typed can't be used. */
export function Numbers({ header, value, onChange, onWrong, focus }: { header: string; value: Extract<Filter, { kind: 'number' }>; onChange: (f: Filter) => void; onWrong?: (wrong: boolean) => void; focus?: boolean }) {
  const [typed, setTyped] = useState({ from: value.from?.toString() ?? '', to: value.to?.toString() ?? '' })
  const read = (text: string) => (text.trim() ? Number(text.replace(/[\s,%RM]|RM/gi, '')) : undefined)
  const [from, to] = [read(typed.from), read(typed.to)]
  const wrong = [from, to].some(Number.isNaN) ? tr('Type numbers only.') : from !== undefined && to !== undefined && from > to ? tr('The first number should be the smaller one.') : undefined
  const change = (part: Partial<typeof typed>) => {
    const next = { ...typed, ...part }
    setTyped(next)
    const [a, b] = [read(next.from), read(next.to)]
    const bad = [a, b].some(Number.isNaN)
    onWrong?.(bad || (a !== undefined && b !== undefined && a > b))
    if (!bad) onChange({ kind: 'number', from: a, to: b })
  }
  return (
    <fieldset>
      <legend className="mb-1.5 font-[560]">{header}</legend>
      <div className="grid grid-cols-2 gap-2">
        <TextField autoFocus={focus} hideLabel label={tr('From')} placeholder={tr('From')} inputMode="decimal" autoComplete="off" value={typed.from} onValueChange={(v) => change({ from: v })} />
        <TextField hideLabel label={tr('To')} placeholder={tr('To')} inputMode="decimal" autoComplete="off" value={typed.to} onValueChange={(v) => change({ to: v })} />
      </div>
      {wrong && <p role="alert" className="mt-1.5 text-[0.8125rem] text-bad">{wrong}</p>}
    </fieldset>
  )
}

/** Every filter that is on, as a tag that takes it off. */
export function FilterTags({ columns, filters, onChange, className = 'pb-4' }: { columns: FilterColumn[]; filters: Filters; onChange: (filters: Filters) => void; className?: string }) {
  const on = columns.flatMap((c) => (filters[c.id] ? [{ c, words: sayFilter(c.header, filters[c.id] as Filter, c.write) }] : []))
  if (!on.length) return null
  return (
    <ul aria-label={tr('Filters that are on')} className={cx('flex flex-wrap items-center gap-2', className)}>
      {on.map(({ c, words }) => (
        <li key={c.id}><Badge name={tr('the filter {words}', { words })} onRemove={() => onChange(Object.fromEntries(Object.entries(filters).filter(([id]) => id !== c.id)))}>{words}</Badge></li>
      ))}
      {on.length > 1 && <li><Button look="quiet" size="small" onClick={() => onChange({})}>{tr('Clear all')}</Button></li>}
    </ul>
  )
}
