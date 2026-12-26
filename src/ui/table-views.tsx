import { DotsThreeIcon } from '@phosphor-icons/react'
import { type FormEvent, useState } from 'react'
import { cx } from '@/lib/cx'
import type { Filters } from '@/lib/filters'
import { tr } from '@/lib/i18n'
import type { RuleGroup } from '@/lib/rules'
import { Button } from './button'
import { Dialog, DialogClose } from './dialog'
import { TextField } from './field'
import { Menu } from './menu'

/** A table the way someone likes to see it. Plain data, so it can be saved with their account. */
export type TableView = {
  name: string
  words?: string
  filters?: Filters
  rules?: RuleGroup
  /** The column it is grouped by. */
  group?: string
  sort?: { id: string; desc?: boolean }
  /** Columns to leave out. Without it, the table's own choice. */
  hidden?: string[]
  order?: string[]
  /** Comes with the page, so nobody can rename or delete it. */
  fixed?: boolean
}

type Props = {
  label: string
  views: TableView[]
  at: string
  /** Someone has changed something since they opened this view. */
  changed: boolean
  countOf: (view: TableView) => number
  onOpen: (view: TableView) => void
  /** Leave it out when people can't save their own. */
  onSave?: (views: TableView[], open?: TableView) => void
  /** The table as it is now. */
  now: Omit<TableView, 'name'>
  className?: string
}

/** Ways to see a table, side by side. People can add their own. */
export function TableViews({ label, views, at, changed, countOf, onOpen, onSave, now, className = 'pb-4' }: Props) {
  const [naming, setNaming] = useState<'new' | 'rename'>()
  const [name, setName] = useState('')
  const [tried, setTried] = useState(false)
  const current = views.find((v) => v.name === at)
  const taken = views.some((v) => v.name.toLowerCase() === name.trim().toLowerCase() && !(naming === 'rename' && v === current))
  const error = !name.trim() ? tr('Type a name.') : taken ? tr('There is already a view with this name.') : undefined
  const ask = (what: 'new' | 'rename') => {
    setName(what === 'rename' ? at : '')
    setTried(false)
    setNaming(what)
  }
  const save = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (error || !onSave) return
    const view = naming === 'rename' && current ? { ...current, name: name.trim() } : { ...now, name: name.trim() }
    onSave(naming === 'rename' ? views.map((v) => (v === current ? view : v)) : [...views, view], view)
    setNaming(undefined)
  }
  const own = onSave && current && !current.fixed
  return (
    <div className={cx('flex flex-wrap items-center gap-1', className)}>
      <div role="group" aria-label={tr('Views of {label}', { label: label.toLowerCase() })} className="contents">
        {views.map((v) => (
          <Button key={v.name} look="quiet" aria-pressed={v === current} className="px-3! font-[450]! text-ink-2! aria-pressed:bg-fill-strong aria-pressed:font-[560]! aria-pressed:text-ink!" onClick={() => onOpen(v)}>
            {v.name} <span className="font-[450]">{countOf(v)}</span>
          </Button>
        ))}
      </div>
      {own && (
        <Menu
          trigger={<Button look="quiet" icon aria-label={tr('Options for the view {at}', { at })}><DotsThreeIcon weight="bold" aria-hidden /></Button>}
          entries={[
            { label: tr('Save changes to it'), disabled: !changed, run: () => { const view = { ...now, name: at }; onSave(views.map((v) => (v === current ? view : v)), view) } },
            { label: tr('Rename'), run: () => ask('rename') },
            'line',
            { label: 'Delete', danger: true, run: () => onSave(views.filter((v) => v !== current), views.find((v) => v !== current)) },
          ]}
        />
      )}
      {changed && onSave && <Button look="secondary" className="ms-1" onClick={() => ask('new')}>{tr('Save as a view')}</Button>}
      <Dialog open={!!naming} onOpenChange={(open) => !open && setNaming(undefined)} title={naming === 'rename' ? tr('Rename view') : tr('Save as a view')} intro={naming === 'rename' ? undefined : tr('It keeps the search, the filters, the sorting and the columns.')}>
        <form noValidate onSubmit={save}>
          <TextField label={tr('Name')} value={name} onValueChange={setName} error={tried ? error : undefined} autoComplete="off" />
          <div className="mt-6 flex justify-end gap-2"><DialogClose render={<Button look="secondary" />}>{tr('Cancel')}</DialogClose><Button type="submit">{tr('Save')}</Button></div>
        </form>
      </Dialog>
    </div>
  )
}
