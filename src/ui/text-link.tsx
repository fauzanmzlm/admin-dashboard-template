import { ArrowSquareOutIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

type Props = {
  children: ReactNode
  /** A page in this app. */
  to?: string
  /** Another website. Opens in a new tab, and says so. */
  href?: string
  /** Underlined only when pointed at. For links that stand alone, not inside a sentence. */
  alone?: boolean
  quiet?: boolean
  className?: string
}

export function TextLink({ children, to, href, alone, quiet, className }: Props) {
  const look = cx('rounded-sm underline-offset-4', alone ? 'font-[560] hover:underline' : 'underline decoration-edge hover:decoration-ink', quiet ? 'text-ink-2 hover:text-ink' : 'soft:text-link', className)
  if (href)
    return (
      <a href={href} target="_blank" rel="noreferrer" className={look}>
        {children}
        <ArrowSquareOutIcon aria-hidden className="ms-1 inline align-[-0.125em]" />
        <span className="sr-only"> {tr('(opens in a new tab)')}</span>
      </a>
    )
  if (!to) return <span aria-disabled="true" role="link" className="rounded-sm text-ink-3">{children}</span>
  return <Link to={to} className={look}>{children}</Link>
}
