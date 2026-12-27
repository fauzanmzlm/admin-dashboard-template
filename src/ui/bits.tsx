import { CaretLeftIcon, CaretRightIcon, CircleNotchIcon, TrayIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { TextLink } from './text-link'

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label={tr('Breadcrumb')}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <CaretRightIcon size={12} aria-hidden className="text-ink-3 rtl:-scale-x-100" />}
            {item.to ? <TextLink alone quiet to={item.to} className="font-[450]">{item.label}</TextLink> : <span aria-current="page" className="font-[560]">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** First, last, and the pages around the current one. Gaps come back as null. */
export function pageList(page: number, pages: number): (number | null)[] {
  const near = new Set([1, pages, page - 1, page, page + 1])
  if (page <= 3) [2, 3, 4].forEach((n) => near.add(n))
  if (page >= pages - 2) [pages - 3, pages - 2, pages - 1].forEach((n) => near.add(n))
  const list = [...near].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b)
  return list.flatMap((n, i) => (i && n - (list[i - 1] ?? 0) > 1 ? [null, n] : [n]))
}

type PaginationProps = { page: number; pages: number; onChange: (page: number) => void; label?: string; /** `joined` puts the numbers in one block. */ look?: 'loose' | 'joined' }

export function Pagination({ page, pages, onChange, label = tr('Pages'), look = 'loose' }: PaginationProps) {
  if (look === 'joined') {
    const cell = 'grid h-(--medium) min-w-(--medium) place-items-center px-2.5 -outline-offset-2 first:rounded-s-lg last:rounded-e-lg enabled:hover:bg-fill disabled:text-ink-3 disabled:opacity-60'
    return (
      <nav aria-label={label} className="inline-flex divide-x divide-line rounded-lg ring-1 ring-line rtl:divide-x-reverse">
        <button type="button" className={cell} aria-label={tr('Previous page')} disabled={page === 1} onClick={() => onChange(page - 1)}><CaretLeftIcon aria-hidden className="rtl:-scale-x-100" /></button>
        {/* A phone has room for the current page only. */}
        {pageList(page, pages).map((n, i) => n === null
          ? <span key={`gap${i}`} aria-hidden className={cx(cell, 'text-ink-3 max-sm:hidden')}>…</span>
          : <button key={n} type="button" aria-label={tr('Page {n}', { n })} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)} className={cx(cell, 'font-[560] tabular-nums', n === page ? 'bg-fill text-ink soft:text-link' : 'text-ink-2 max-sm:hidden')}>{n}</button>)}
        <button type="button" className={cell} aria-label={tr('Next page')} disabled={page === pages} onClick={() => onChange(page + 1)}><CaretRightIcon aria-hidden className="rtl:-scale-x-100" /></button>
      </nav>
    )
  }
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1">
      <Button look="quiet" icon aria-label={tr('Previous page')} disabled={page === 1} onClick={() => onChange(page - 1)}><CaretLeftIcon className="rtl:-scale-x-100" /></Button>
      {pageList(page, pages).map((n, i) =>
        n === null ? (
          <span key={`gap${i}`} aria-hidden className="w-6 text-center text-ink-3">…</span>
        ) : (
          <Button key={n} look={n === page ? 'primary' : 'quiet'} icon aria-label={tr('Page {n}', { n })} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)}>{n}</Button>
        ),
      )}
      <Button look="quiet" icon aria-label={tr('Next page')} disabled={page === pages} onClick={() => onChange(page + 1)}><CaretRightIcon className="rtl:-scale-x-100" /></Button>
    </nav>
  )
}

export const Spinner = ({ label, size = 20 }: { label: string; size?: number }) => (
  <span role="status" className="inline-flex">
    <CircleNotchIcon size={size} aria-hidden className="animate-spin" />
    <span className="sr-only">{label}</span>
  </span>
)

export function Divider({ children }: { children?: ReactNode }) {
  if (!children) return <hr className="w-full border-line" />
  return <div className="flex w-full items-center gap-3 text-[0.8125rem] text-ink-3 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">{children}</div>
}

export const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="inline-grid h-6 min-w-6 place-items-center rounded-[5px] bg-panel px-1.5 font-sans text-xs font-[560] shadow-[0_1px_0_var(--edge)] ring-1 ring-edge/50">{children}</kbd>
)

export function Empty({ art, title, children, action, className }: { art?: ReactNode; title: string; children?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx('grid justify-items-center gap-1 py-8 text-center', className)}>
      {art ? <div className="mb-3">{art}</div> : <span aria-hidden className="mb-3 hidden size-12 place-items-center rounded-full bg-soft-1 text-deep-1 soft:grid"><TrayIcon size={22} /></span>}
      <p className="font-[560]">{title}</p>
      {children && <p className="max-w-xs text-ink-2">{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}
