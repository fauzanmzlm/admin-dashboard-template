import { CheckIcon, MinusIcon } from '@phosphor-icons/react'
import { Fragment, type ReactNode, useState } from 'react'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Badge } from './badge'
import { Switch } from './switch'

type Value = string | number | boolean | undefined
export type CompareRow<T> = {
  name: string
  hint?: string
  /** True and false turn into a tick and a dash. */
  value: (item: T) => Value
  /** Draws the value another way. */
  show?: (item: T) => ReactNode
  /** Marks the best number, when more or less of it is clearly better. */
  best?: 'high' | 'low'
}
type Props<T> = {
  label: string
  items: T[]
  getId: (item: T) => string
  /** The top of each column: a name, a picture, a price or a button. */
  head: (item: T) => ReactNode
  groups: { name: string; rows: CompareRow<T>[] }[]
  /** Gives one column a frame, such as the plan most people take. */
  chosen?: string
  /** Lets people hide rows where everything is the same. */
  differences?: boolean
}

/** A few things side by side, one in each column. The names stay in view when it scrolls sideways. */
export function CompareTable<T>({ label, items, getId, head, groups, chosen, differences }: Props<T>) {
  const [only, setOnly] = useState(false)
  const shown = groups.map((g) => ({ ...g, rows: only ? g.rows.filter((r) => new Set(items.map(r.value)).size > 1) : g.rows })).filter((g) => g.rows.length)
  const last = shown.at(-1)?.rows.at(-1)
  const side = (item: T) => getId(item) === chosen && 'border-x border-act'
  const draw = (row: CompareRow<T>, item: T) => {
    const v = row.value(item)
    if (row.show) return row.show(item)
    if (v === true) return <><CheckIcon aria-hidden weight="bold" size={16} className="inline" /><span className="sr-only">{tr('Yes')}</span></>
    if (v === false || v === undefined) return <><MinusIcon aria-hidden size={16} className="inline text-ink-3" /><span className="sr-only">{tr('No')}</span></>
    return typeof v === 'number' ? count(v) : v
  }
  return (
    <div className="w-full min-w-0">
      {differences && <div className="flex pb-4"><Switch checked={only} onCheckedChange={setOnly}>{tr('Only show differences')}</Switch></div>}
      <div role="region" aria-label={tr('{label}, scrolls sideways', { label })} tabIndex={0} className="relative overflow-x-auto -outline-offset-2">
        <table className="w-full table-fixed border-separate border-spacing-0" style={{ minWidth: 130 + items.length * 150 }}>
          <caption className="sr-only">{label}</caption>
          <colgroup><col className="w-32.5 sm:w-48" />{items.map((i) => <col key={getId(i)} />)}</colgroup>
          <thead>
            <tr>
              <td className="sticky start-0 z-1 bg-panel" />
              {items.map((i) => <th key={getId(i)} scope="col" className={cx('p-4 text-start align-bottom font-[450]', side(i), getId(i) === chosen && 'rounded-t-xl border-t')}>{head(i)}</th>)}
            </tr>
          </thead>
          <tbody>
            {shown.map((g) => (
              <Fragment key={g.name}>
                <tr>
                  <th scope="rowgroup" className="sticky start-0 z-1 border-b border-line bg-panel pt-6 pe-3 pb-2 text-start font-[560]">{g.name}</th>
                  {items.map((i) => <td key={getId(i)} className={cx('border-b border-b-line', side(i))} />)}
                </tr>
                {g.rows.map((row) => {
                  const numbers = items.map(row.value).filter((v) => typeof v === 'number')
                  const top = row.best && new Set(numbers).size > 1 ? Math[row.best === 'high' ? 'max' : 'min'](...numbers) : undefined
                  return (
                    <tr key={row.name}>
                      <th scope="row" className="sticky start-0 z-1 border-b border-line bg-panel py-2.5 pe-3 text-start align-top font-[450] text-ink-2">
                        {row.name}
                        {row.hint && <span className="block text-[0.8125rem] text-ink-3">{row.hint}</span>}
                      </th>
                      {items.map((i) => {
                        const wins = top !== undefined && row.value(i) === top
                        return (
                          <td key={getId(i)} className={cx('border-b px-4 py-2.5 align-top', side(i), getId(i) === chosen && row === last ? 'rounded-b-xl border-b-act' : 'border-b-line', wins && 'font-[560]')}>
                            <span className="flex flex-wrap items-center gap-2">{draw(row, i)}{wins && <Badge>{tr('Best')}</Badge>}</span>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {!shown.length && <p className="py-6 text-ink-2">{tr('They are the same in everything listed here.')}</p>}
    </div>
  )
}
