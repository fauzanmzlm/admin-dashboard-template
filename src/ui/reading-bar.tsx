import { type RefObject, useEffect, useRef } from 'react'
import { cx } from '@/lib/cx'

/** Fills up as someone reads. Give it a box that scrolls, or leave `of` out for the whole page. */
export function ReadingBar({ of, className }: { of?: RefObject<HTMLElement | null>; className?: string }) {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = of?.current ?? document.documentElement
    const from = of?.current ?? window
    const draw = () => {
      const far = el.scrollHeight - el.clientHeight
      if (bar.current) bar.current.style.transform = `scaleX(${far > 0 ? Math.min(1, el.scrollTop / far) : 1})`
    }
    draw()
    from.addEventListener('scroll', draw, { passive: true })
    window.addEventListener('resize', draw)
    return () => {
      from.removeEventListener('scroll', draw)
      window.removeEventListener('resize', draw)
    }
  }, [of])
  return <div ref={bar} aria-hidden className={cx('h-0.5 origin-left scale-x-0 bg-ink rtl:origin-right', className)} />
}
