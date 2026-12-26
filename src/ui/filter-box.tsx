import { FunnelIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { cx } from '@/lib/cx'
import { type Filter, type Filters, tidy } from '@/lib/filters'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { type FilterColumn, Numbers } from './column-filter'
import { DateField } from './date-field'
import { TextField } from './field'
import { PopBox } from './popover'
import { Select } from './select'

type Props = {
  columns: FilterColumn[]
  value: Filters
  onChange: (value: Filters) => void
  /** What a choice filter offers. */
  choices: (id: string) => string[]
  /** How many are on, for the number on the button. */
  on: number
  /** Takes everything off, also what `more` added. */
  onReset: () => void
  /** Opens a place for rules that go further than one field each. */
  more?: () => void
}

/** One button for every filter of a table. Nothing changes until "Apply filters". */
export function FilterBox({ columns, value, onChange, choices, on, onReset, more }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <PopBox
      label={tr('Filters')} align="end" open={open} onOpenChange={setOpen}
      trigger={
        <Button look="quiet" icon className="relative h-10 text-ink-2!" title={tr('Filters')} aria-label={on ? `${tr('Filters')}, ${on} ${tr('on')}` : tr('Filters')}>
          <FunnelIcon aria-hidden weight="fill" />
          {/* Drawn by the style sheet, because the button's name already says it. */}
          <span aria-hidden data-on={on} className={cx('before:content-[attr(data-on)] absolute -end-0.5 -top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full px-1 text-[0.6875rem] tabular-nums', on ? 'bg-act text-on-act' : 'bg-fill-strong text-ink')} />
        </Button>
      }
    >
      <Fields
        {...{ columns, value, choices }}
        onApply={(next) => { onChange(next); setOpen(false) }}
        onReset={() => { onReset(); setOpen(false) }}
        more={more && (() => { more(); setOpen(false) })}
      />
    </PopBox>
  )
}

const any = 'any'
const several = 'several'

function Fields({ columns, value, choices, onApply, onReset, more }: Pick<Props, 'columns' | 'value' | 'choices' | 'onReset' | 'more'> & { onApply: (value: Filters) => void }) {
  const [draft, setDraft] = useState(value)
  const [wrong, setWrong] = useState<string[]>([])
  const put = (id: string, f?: Filter) => setDraft((now) => {
    const { [id]: _, ...rest } = now
    const next = f && tidy(f)
    return next ? { ...rest, [id]: next } : rest
  })
  const spans = columns.filter((c) => c.filter === 'date' || c.filter === 'number').length
  return (
    <form
      noValidate className="flex max-h-[min(36rem,calc(var(--available-height)-2rem))] w-76 max-w-full flex-col"
      onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); if (!wrong.length) onApply(draft) }}
    >
      <div className="flex items-center justify-between gap-3 pb-3">
        <h2>{tr('Filters')}</h2>
        <button type="button" onClick={onReset} className="rounded-sm font-[560] text-bad underline-offset-4 hover:underline">{tr('Reset filters')}</button>
      </div>
      <div className="-mx-1 grid min-h-0 gap-4 overflow-y-auto px-1 pt-0.5 pb-1">
        {columns.map((c) => {
          const f = draft[c.id]
          if (c.filter === 'words') return <TextField key={c.id} label={c.header} autoComplete="off" value={f?.kind === 'words' ? f.words : ''} onValueChange={(words) => put(c.id, { kind: 'words', words })} />
          if (c.filter === 'number') return <Numbers key={c.id} header={c.header} value={f?.kind === 'number' ? f : { kind: 'number' }} onChange={(next) => put(c.id, next)} onWrong={(bad) => setWrong((all) => [...all.filter((id) => id !== c.id), ...(bad ? [c.id] : [])])} />
          if (c.filter === 'date') {
            const now = f?.kind === 'date' ? f : { kind: 'date' as const }
            // A single date needs no name in front. Next to other dates or numbers, each says which it is.
            const name = (word: string) => (spans > 1 ? `${c.header}, ${word.toLowerCase()}` : word)
            return (
              <div key={c.id} className="grid gap-4">
                <DateField label={name(tr('From'))} value={now.from} onChange={(from) => put(c.id, { ...now, from })} />
                <DateField label={name(tr('To'))} min={now.from} value={now.to} onChange={(to) => put(c.id, { ...now, to })} />
              </div>
            )
          }
          const chosen = f?.kind === 'choice' ? f.any : []
          return (
            <Select
              key={c.id} label={c.header} value={chosen.length > 1 ? several : chosen.length ? `=${chosen[0]}` : any}
              onChange={(v) => v !== several && put(c.id, { kind: 'choice', any: v === any ? [] : [v.slice(1)] })}
              options={[
                { value: any, label: tr('All') },
                // A saved view can ask for more than one.
                ...(chosen.length > 1 ? [{ value: several, label: tr('{n} chosen', { n: chosen.length }) }] : []),
                ...choices(c.id).map((v) => ({ value: `=${v}`, label: c.write?.(v) ?? tr(v) })),
              ]}
            />
          )
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
        <Button type="submit">{tr('Apply filters')}</Button>
        {more && <Button look="quiet" onClick={more}>{tr('More rules')}</Button>}
      </div>
    </form>
  )
}
