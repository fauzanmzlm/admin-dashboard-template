import { useEffect, useRef, useState } from 'react'
import { calm } from '@/lib/motion'

type Props = {
  text: string
  /** Words a second. */
  speed?: number
  /** Shows everything at once. */
  whole?: boolean
  onDone?: () => void
  className?: string
}

/** Text that appears as it is written. Screen readers get all of it straight away. */
export function Written({ text, speed = 18, whole, onDone, className }: Props) {
  const words = text.split(/(?<=\s)/)
  const [count, setCount] = useState(0)
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone })
  const all = whole || count >= words.length

  useEffect(() => setCount(calm() ? Infinity : 0), [text])
  useEffect(() => {
    if (all) return done.current?.()
    const timer = setInterval(() => setCount((n) => n + 1), 1000 / speed)
    return () => clearInterval(timer)
  }, [all, speed])
  return (
    <p className={className}>
      <span className="sr-only">{text}</span>
      {/* The rest is there but unseen, so the lines below don't jump. */}
      <span aria-hidden>{all ? text : <>{words.slice(0, count).join('')}<span className="opacity-0">{words.slice(count).join('')}</span></>}</span>
    </p>
  )
}
