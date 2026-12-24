import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react'
import { calm, feels, move, speeds } from '@/lib/motion'

export type AppearProps = {
  kind?: 'fade' | 'slide' | 'grow' | 'turn'
  speed?: keyof typeof speeds
  feel?: keyof typeof feels
  /** How far it slides, in pixels. */
  distance?: number
  /** Waits this many milliseconds first. */
  wait?: number
  /** Plays again each time this changes. */
  again?: unknown
  /** Waits until it scrolls into view, then plays once. */
  onScroll?: boolean
  className?: string
  children: ReactNode
}

/** Lets something come in. With less motion switched on, it is simply there. */
export function Appear({ kind = 'fade', speed = 'normal', feel = 'soft', distance = 16, wait = 0, again, onScroll, className, children }: AppearProps) {
  const box = useRef<HTMLDivElement>(null)
  const play = () => {
    const el = box.current
    if (!el) return
    const from = { fade: 'none', slide: `translateY(${distance}px)`, grow: 'scale(0.9)', turn: 'perspective(40rem) rotateX(-60deg)' }[kind]
    el.style.opacity = ''
    for (const a of el.getAnimations()) a.cancel()
    move(el, [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: speeds[speed], easing: feels[feel], delay: wait, fill: 'backwards' })
  }
  const latest = useRef(play)
  useEffect(() => { latest.current = play })

  useLayoutEffect(() => { if (!onScroll) play() }, [again, onScroll])
  useEffect(() => {
    const el = box.current
    if (!onScroll || !el || calm()) return
    el.style.opacity = '0'
    const watch = new IntersectionObserver(([seen]) => {
      if (!seen?.isIntersecting) return
      watch.disconnect()
      latest.current()
    }, { threshold: 0.25 })
    watch.observe(el)
    return () => { watch.disconnect(); el.style.opacity = '' }
  }, [onScroll])
  return <div ref={box} className={className}>{children}</div>
}
