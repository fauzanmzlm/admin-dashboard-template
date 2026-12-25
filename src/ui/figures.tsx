import { locale } from '@/lib/i18n'
import { useEffect, useRef, useState } from 'react'
import { calm } from '@/lib/motion'
import { cx } from '@/lib/cx'

type Props = { value: number; format?: (n: number) => string; className?: string }
const plain = (n: number) => n.toLocaleString(locale)

/** Counts to a new value. Screen readers only hear the real one. */
export function CountUp({ value, from = 0, format = plain, duration = 900, className }: Props & { from?: number; duration?: number }) {
  const [shown, setShown] = useState(from)
  const last = useRef(from)
  useEffect(() => {
    const start = last.current
    const began = performance.now()
    let frame = 0
    const step = (now: number) => {
      const part = calm() ? 1 : Math.min(1, (now - began) / duration)
      last.current = part === 1 ? value : Math.round(start + (value - start) * (1 - (1 - part) ** 4))
      setShown(last.current)
      if (part < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, duration])
  return <span className={cx('tabular-nums', className)}><span aria-hidden>{format(shown)}</span><span className="sr-only">{format(value)}</span></span>
}

/** Rolls only the digits that changed, like the counter on a till. */
export function Rolling({ value, format = plain, className }: Props) {
  const text = format(value)
  return (
    <span className={cx('inline-flex tabular-nums', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden dir="ltr" className="inline-flex h-[1.4em] overflow-hidden leading-[1.4]">
        {[...text].map((c, i) => {
          // Counted from the end, so the units stay the units when a number gets longer.
          const key = text.length - i
          return /\d/.test(c)
            ? <span key={key} className="h-fit transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>{Array.from({ length: 10 }, (_, n) => <span key={n} className="block">{n}</span>)}</span>
            : <span key={key} className="whitespace-pre">{c}</span>
        })}
      </span>
    </span>
  )
}
