import { type KeyboardEvent, type PointerEvent, type ReactNode, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { useSettings } from '@/lib/settings'

type Props = {
  /** Names the line people drag, such as "Resize the list". */
  label: string
  /** Exactly two. Put another Panes inside for more. */
  children: [ReactNode, ReactNode]
  /** Share of the first pane, in percent. */
  start?: number
  min?: number
  max?: number
  /** One above the other. */
  stacked?: boolean
  className?: string
}

/** Two areas with a line between them to drag. Double-click puts it back. */
export function Panes({ label, children, start = 50, min = 20, max = 80, stacked, className }: Props) {
  const [share, setShare] = useState(start)
  const [{ dir }] = useSettings()
  const box = useRef<HTMLDivElement>(null)
  const flip = dir === 'rtl' && !stacked
  const set = (n: number) => setShare(Math.min(max, Math.max(min, n)))

  const drag = (e: PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !box.current) return
    const r = box.current.getBoundingClientRect()
    const part = stacked ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width
    set((flip ? 1 - part : part) * 100)
  }
  const press = (e: KeyboardEvent) => {
    const more = stacked ? 'ArrowDown' : flip ? 'ArrowLeft' : 'ArrowRight'
    const less = stacked ? 'ArrowUp' : flip ? 'ArrowRight' : 'ArrowLeft'
    const to = ({ [more]: share + 5, [less]: share - 5, Home: min, End: max } as Record<string, number>)[e.key]
    if (to === undefined) return
    e.preventDefault()
    set(to)
  }
  return (
    <div ref={box} className={cx('flex min-h-0 min-w-0', stacked && 'flex-col', className)}>
      <div className="min-h-0 min-w-0 overflow-auto" style={{ flex: `${share} 1 0` }}>{children[0]}</div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation={stacked ? 'horizontal' : 'vertical'}
        aria-valuenow={Math.round(share)}
        aria-valuemin={min}
        aria-valuemax={max}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={drag}
        onKeyDown={press}
        onDoubleClick={() => setShare(start)}
        className={cx('group relative z-1 shrink-0 touch-none bg-line', stacked ? 'h-px cursor-row-resize before:absolute before:inset-x-0 before:-inset-y-2' : 'w-px cursor-col-resize before:absolute before:inset-y-0 before:-inset-x-2')}
      >
        <i aria-hidden className={cx('absolute top-1/2 left-1/2 -translate-1/2 rounded-full bg-edge group-hover:bg-ink', stacked ? 'h-1 w-8' : 'h-8 w-1')} />
      </div>
      <div className="min-h-0 min-w-0 overflow-auto" style={{ flex: `${100 - share} 1 0` }}>{children[1]}</div>
    </div>
  )
}
