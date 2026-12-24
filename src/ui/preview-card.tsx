import { PreviewCard as Base } from '@base-ui/react/preview-card'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cx } from '@/lib/cx'

/**
 * Shows a little more about a link when someone points at it or tabs to it.
 * Phones have no pointer, so everything in the card must also be on the page it leads to.
 */
export function PreviewCard({ to, children, card, className }: { to: string; children: ReactNode; card: ReactNode; className?: string }) {
  return (
    <Base.Root>
      <Base.Trigger render={<Link to={to} />} className={cx('rounded-sm underline decoration-edge underline-offset-4 hover:decoration-ink', className)}>{children}</Base.Trigger>
      <Base.Portal>
        <Base.Positioner sideOffset={8} className="z-40">
          <Base.Popup className="pop-motion w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-pop p-4 shadow-pop">{card}</Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
