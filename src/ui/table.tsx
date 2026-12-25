import type { ComponentProps, ReactNode } from 'react'
import { cx } from '@/lib/cx'

type Props = {
  /** Says what the table holds. */
  caption: string
  showCaption?: boolean
  look?: 'lines' | 'striped' | 'boxed'
  /** Less space around each cell. */
  dense?: boolean
  /** Keeps the heading in view while the rows scroll. Needs a height, such as max-h-72. */
  sticky?: boolean
  className?: string
  children: ReactNode
}

const looks = {
  lines: '[&_tbody_tr]:border-t [&_tbody_tr]:border-line',
  striped: '[&_tbody_tr:nth-child(odd)]:bg-side [&_td:first-child]:rounded-s-md [&_td:last-child]:rounded-e-md [&_th:first-child]:rounded-s-md',
  boxed: '[&_td]:border [&_th]:border [&_td]:border-line [&_th]:border-line',
}

/** A plain table with the template's spacing. Write the rows inside it as normal. */
export function Table({ caption, showCaption, look = 'lines', dense, sticky, className, children }: Props) {
  return (
    // Focusable, so the keyboard can scroll it sideways on a phone.
    <div role="region" aria-label={caption} tabIndex={0} data-sheet="" className={cx('relative w-full overflow-auto -outline-offset-2', className)}>
      <table
        className={cx(
          'w-full [&_td]:align-top [&_tfoot]:border-t [&_tfoot]:border-edge/60 [&_tfoot_:is(td,th)]:font-[560] [&_thead_th]:whitespace-nowrap [&_thead_th]:text-[0.8125rem] [&_thead_th]:font-[450] [&_thead_th]:text-ink-2 [&_th]:text-start',
          dense ? '[&_:is(td,th)]:px-2.5 [&_:is(td,th)]:py-1.5' : '[&_:is(td,th)]:px-3 [&_:is(td,th)]:py-2.5',
          sticky && '[&_thead_th]:sticky [&_thead_th]:top-0 [&_thead_th]:z-1 [&_thead_th]:bg-panel [&_thead_th]:shadow-[0_1px_0_var(--line)]',
          looks[look],
        )}
      >
        <caption className={showCaption ? 'px-3 pb-3 text-start text-base font-[560]' : 'sr-only'}>{caption}</caption>
        {children}
      </table>
    </div>
  )
}

/** Cells for numbers, so the digits line up. */
export const NumberHead = ({ className, ...rest }: ComponentProps<'th'>) => <th scope="col" {...rest} className={cx('text-end!', className)} />
export const NumberCell = ({ className, ...rest }: ComponentProps<'td'>) => <td {...rest} className={cx('text-end tabular-nums', className)} />
