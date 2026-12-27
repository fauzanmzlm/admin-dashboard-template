import { CheckCircleIcon, XCircleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Pagination } from './bits'
import { type ButtonProps, looks } from './button'
import { Select } from './select'

/** The space at the sides of every band in a table's box. */
export const side = 'px-4 sm:px-6'
/** The box itself. Its children are bands with a line between them. */
export const tableBox = 'divide-y divide-line rounded-xl bg-panel ring-1 ring-line'

type TopProps = {
  title: string
  about?: ReactNode
  /** The main button, and any beside it. */
  add?: ReactNode
  /** The table is what the page is about, so its title is the page's heading. */
  main?: boolean
}

export function TableTop({ title, about, add, main }: TopProps) {
  const Heading = main ? 'h1' : 'h2'
  return (
    <div className={cx('flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 sm:py-5', side)}>
      <div className="min-w-0">
        <Heading className={main ? 'text-xl font-[600] tracking-tight' : undefined}>{title}</Heading>
        {about && <p className="mt-0.5 max-w-prose text-ink-2">{about}</p>}
      </div>
      {add && <div className="flex flex-wrap gap-2">{add}</div>}
    </div>
  )
}

/** A choice with its name in front, in one block. */
export function NamedSelect({ label, value, options, onChange, className }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void; className?: string }) {
  return (
    <div className="flex max-w-full">
      <span aria-hidden className="-me-px flex shrink-0 items-center rounded-s-lg px-3 text-ink-2 ring-1 ring-edge/70 ring-inset">{label}</span>
      <Select hideLabel label={label} value={value} onChange={onChange} options={options} className={cx('[&_[role=combobox]]:rounded-s-none', className)} />
    </div>
  )
}

type FootProps = {
  label: string
  /** Counted from 1. */
  page: number
  size: number
  n: number
  onPage: (page: number) => void
  sizes?: number[]
  onSize?: (size: number) => void
}

export function TableFoot({ label, page, size, n, onPage, sizes, onSize }: FootProps) {
  const pages = Math.max(1, Math.ceil(n / size))
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <p role="status" className="text-ink-2">{tr('Showing {from} to {to} of {n} results', { from: count(n && (page - 1) * size + 1), to: count(Math.min(page * size, n)), n: count(n) })}</p>
      {sizes && onSize && <NamedSelect label={tr('Per page')} className="w-20" value={String(size)} onChange={(v) => onSize(Number(v))} options={sizes.map((s) => ({ value: String(s), label: String(s) }))} />}
      {pages > 1 && <Pagination look="joined" label={tr('{label}, pages', { label })} page={page} pages={pages} onChange={onPage} />}
    </div>
  )
}

export type RowAction = { label: string; icon: ReactNode; danger?: boolean; /** Grey, for a button that changes nothing. */ quiet?: boolean; /** Any look of a normal button, such as info or warning. */ look?: ButtonProps['look'] } & ({ run: () => void } | { to: string })

/** One or two things to do with a row. Use a menu for more. `of` names the row for screen readers. On phones only the icons show. */
export function RowActions({ of, items, look = 'filled' }: { of: string; items: RowAction[]; look?: 'filled' | 'words' }) {
  return (
    <span className={cx('flex justify-end', look === 'filled' ? 'gap-1.5' : 'gap-1 sm:gap-4')}>
      {items.map((a) => {
        const name = `${a.label}, ${of}`
        const style = cx(
          'inline-flex items-center gap-1.5 font-[560] max-sm:size-9 max-sm:justify-center [&_svg]:size-[1.15em] [&_svg]:shrink-0 max-sm:[&_svg]:size-[1.125rem]',
          look === 'words'
            ? cx('rounded underline-offset-4 hover:underline', a.danger ? 'text-bad' : 'text-ink soft:text-link')
            : cx('rounded-lg text-[0.8125rem] transition-colors sm:h-8 sm:px-2.5', a.look ? looks[a.look] : a.danger ? looks.erase : a.quiet ? 'bg-fill-strong text-ink hover:bg-line' : looks.primary),
        )
        const inside = <>{a.icon}<span className="max-sm:sr-only">{a.label}</span></>
        return 'to' in a ? <Link key={a.label} to={a.to} aria-label={name} className={style}>{inside}</Link> : <button key={a.label} type="button" onClick={a.run} aria-label={name} className={style}>{inside}</button>
      })}
    </span>
  )
}

/** A tick or a cross. `words` says what each means, for people who can't see it. */
export function YesNo({ yes, words = [tr('Yes'), tr('No')] }: { yes: boolean; words?: [yes: string, no: string] }) {
  const said = words[yes ? 0 : 1]
  const Icon = yes ? CheckCircleIcon : XCircleIcon
  return <span title={said} className={cx('inline-flex align-middle', yes ? 'text-good' : 'text-bad')}><Icon size={24} aria-hidden /><span className="sr-only">{said}</span></span>
}
