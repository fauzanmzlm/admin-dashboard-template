import { type ReactElement, useState } from 'react'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { PopBox } from './popover'

type Props = {
  /** `always` keeps a column in view, with a tick nobody can take off. */
  columns: { id: string; header: string; always?: boolean }[]
  shown: string[]
  /** What "Reset" goes back to. */
  start: string[]
  onChange: (shown: string[]) => void
  trigger: ReactElement
}

/** Chooses the columns of a table. Nothing changes until "Apply columns". */
export function ColumnBox({ columns, shown, start, onChange, trigger }: Props) {
  const [open, setOpen] = useState(false)
  const done = (next: string[]) => { onChange(next); setOpen(false) }
  return (
    <PopBox label={tr('Columns')} align="end" open={open} onOpenChange={setOpen} trigger={trigger}>
      <Ticks {...{ columns, shown }} onApply={done} onReset={() => done(start)} />
    </PopBox>
  )
}

function Ticks({ columns, shown, onApply, onReset }: Pick<Props, 'columns' | 'shown'> & { onApply: (shown: string[]) => void; onReset: () => void }) {
  const [draft, setDraft] = useState(shown)
  return (
    <form
      noValidate className="flex max-h-[min(36rem,calc(var(--available-height)-2rem))] w-72 max-w-full flex-col"
      onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); onApply(draft) }}
    >
      <div className="flex items-center justify-between gap-3 pb-3">
        <h2>{tr('Columns')}</h2>
        <button type="button" onClick={onReset} className="rounded-sm font-[560] text-bad underline-offset-4 hover:underline">{tr('Reset columns')}</button>
      </div>
      <ul className="-mx-1 grid min-h-0 gap-1 overflow-y-auto px-1 py-0.5">
        {columns.map((c) => {
          const on = c.always || draft.includes(c.id)
          // An empty table helps no one, so the last tick stays.
          const last = on && columns.filter((o) => o.always || draft.includes(o.id)).length === 1
          return (
            <li key={c.id}>
              <label className="flex min-h-9 items-center gap-3 [&_[role=checkbox][data-disabled]]:bg-ink-3/60! [&_[role=checkbox][data-disabled]]:opacity-100! [&_[role=checkbox][data-disabled]]:ring-transparent!">
                <Checkbox checked={on} disabled={c.always || last} onCheckedChange={(tick) => setDraft(tick ? [...draft, c.id] : draft.filter((id) => id !== c.id))} />
                {c.header}
              </label>
            </li>
          )
        })}
      </ul>
      <div className="pt-4"><Button type="submit">{tr('Apply columns')}</Button></div>
    </form>
  )
}
