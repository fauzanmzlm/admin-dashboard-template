import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { CopyButton } from './copy-button'

export type Detail = {
  name: string
  /** Text, a badge, a link, a picture. Leave it out when nobody knows it yet. */
  value?: ReactNode
  /** Adds a copy button that copies this. */
  copy?: string
  hint?: string
  /** Takes the whole width. */
  wide?: boolean
}
type Props = {
  items: Detail[]
  /** `side` puts the names beside the values, `lines` adds a line between them, and `above` sets them in columns. */
  look?: 'side' | 'lines' | 'above'
  /** Written where a value is missing. */
  missing?: string
}

/** Everything about one thing, to read and not to change. */
export function Details({ items, look = 'side', missing = tr('Not given') }: Props) {
  return (
    <dl className={cx('w-full', look === 'above' ? 'grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-x-6 gap-y-5' : look === 'side' ? 'grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2' : 'divide-y divide-line')}>
      {items.map((d) => (
        <div key={d.name} className={look === 'side' ? 'contents' : look === 'lines' ? 'grid gap-x-6 gap-y-0.5 py-3 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]' : cx('min-w-0', d.wide && 'col-span-full')}>
          <dt className="text-ink-2">{d.name}</dt>
          <dd className={cx('min-w-0 [overflow-wrap:anywhere]', look === 'above' && 'mt-0.5')}>
            <div className="flex items-center gap-1">
              <div className="min-w-0">{d.value === undefined || d.value === '' ? <span className="text-ink-3">{missing}</span> : d.value}</div>
              {d.copy && <CopyButton text={d.copy} name={d.name.toLowerCase()} />}
            </div>
            {d.hint && <p className="text-[0.8125rem] text-ink-2">{d.hint}</p>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Shows the first lines of a long text. The button only comes when there is more. */
export function LongText({ children, lines = 3 }: { children: string; lines?: number }) {
  const box = useRef<HTMLParagraphElement>(null)
  const [open, setOpen] = useState(false)
  const [more, setMore] = useState(false)
  useLayoutEffect(() => {
    const el = box.current
    if (!el || open) return
    const look = new ResizeObserver(() => setMore(el.scrollHeight > el.clientHeight + 1))
    look.observe(el)
    return () => look.disconnect()
  }, [open])
  return (
    <div>
      <p ref={box} className="whitespace-pre-line" style={open ? undefined : { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden' }}>{children}</p>
      {(more || open) && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 rounded font-[560] underline-offset-4 hover:underline">{open ? tr('Show less') : tr('Show more')}</button>}
    </div>
  )
}
