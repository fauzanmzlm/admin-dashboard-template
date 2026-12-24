import type { ReactNode } from 'react'

type Props = {
  /** The picture, avatar or icon. */
  art: ReactNode
  title: ReactNode
  /** Small text beside the title, such as a time. */
  aside?: ReactNode
  children?: ReactNode
  actions?: ReactNode
  /** Replies, or anything else indented under this item. */
  under?: ReactNode
}

/** A picture beside text. The base of comments, messages and activity. */
export function Media({ art, title, aside, children, actions, under }: Props) {
  return (
    <div className="flex w-full items-start gap-3">
      <div className="shrink-0">{art}</div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-[560]">{title}</span>
          {aside && <span className="text-[0.8125rem] text-ink-3">{aside}</span>}
        </div>
        {children && <div className="mt-0.5 text-ink-2">{children}</div>}
        {actions && <div className="-ms-2.5 mt-1 flex gap-1">{actions}</div>}
        {under && <div className="mt-4 grid gap-4">{under}</div>}
      </div>
    </div>
  )
}
