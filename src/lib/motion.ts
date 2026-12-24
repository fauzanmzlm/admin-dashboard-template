import { useLayoutEffect, useRef } from 'react'
import { flushSync } from 'react-dom'

/** True when someone asked their device for less motion. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** How long, in milliseconds. Most things in an app should take under a third of a second. */
export const speeds = { fast: 140, normal: 240, slow: 480 }
export const feels = {
  /** Quick at first, then it settles. The right one most of the time. */
  soft: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  /** The same speed all the way, for bars and clocks. */
  even: 'linear',
  /** Goes a touch too far and comes back. Keep it for something people picked up. */
  lively: 'cubic-bezier(0.3, 1.4, 0.5, 1)',
}

/** Animates an element, or does nothing when someone wants less motion. */
export function move(el: Element, frames: Keyframe[], { duration = speeds.normal, easing = feels.soft, ...rest }: KeyframeAnimationOptions = {}) {
  return calm() ? undefined : el.animate(frames, { duration, easing, ...rest })
}

type Place = { x: number; y: number; node: HTMLElement }

/**
 * Slides the children of a box to their new places when they are sorted, added or removed.
 * Give each child its own `data-move`, and put the ref on the box. The box should be `relative`.
 * `swap` is for tables: rows change places, and new or removed ones just appear or go.
 */
export function useMoves<T extends HTMLElement>({ swap = false }: { swap?: boolean } = {}) {
  const box = useRef<T>(null)
  const before = useRef<{ width: number; places: Map<string, Place> }>(undefined)

  // Runs after every render on purpose: it compares where things are with where they were.
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const places = new Map<string, Place>()
    for (const node of el.children) if (node instanceof HTMLElement && node.dataset.move) places.set(node.dataset.move, { x: node.offsetLeft, y: node.offsetTop, node })
    const old = before.current
    before.current = { width: el.clientWidth, places }
    // The first time, or after the window changed size, there is nothing to compare with.
    if (!old || old.width !== el.clientWidth || calm()) return

    for (const [id, now] of places) {
      const was = old.places.get(id)
      if (!was) {
        if (!swap) move(now.node, [{ opacity: 0, transform: 'scale(0.97)' }, { opacity: 1, transform: 'none' }])
        continue
      }
      const [x, y] = [was.x - now.x, was.y - now.y]
      if (!x && !y) continue
      // Carries on from where it is, if it was still moving.
      const held = new DOMMatrix(getComputedStyle(now.node).transform)
      for (const a of now.node.getAnimations()) if (a.id === 'move') a.cancel()
      move(now.node, [{ transform: `translate(${x + held.m41}px, ${y + held.m42}px)` }, { transform: 'none' }], { id: 'move' })
    }
    if (swap) return
    for (const [id, was] of old.places) {
      if (places.has(id)) continue
      // React has taken it away, so a copy fades out in its place.
      const ghost = was.node.cloneNode(true) as HTMLElement
      delete ghost.dataset.move
      ghost.inert = true
      ghost.ariaHidden = 'true'
      Object.assign(ghost.style, { position: 'absolute', left: `${was.x}px`, top: `${was.y}px`, width: `${was.node.dataset.wide ?? el.clientWidth}px`, margin: '0', pointerEvents: 'none' })
      el.append(ghost)
      const fade = move(ghost, [{ opacity: 1 }, { opacity: 0, transform: 'scale(0.97)' }], { duration: speeds.fast })
      if (fade) fade.onfinish = fade.oncancel = () => ghost.remove()
      else ghost.remove()
    }
  })

  // A removed child has no size any more, so its width is noted while it is still there.
  useLayoutEffect(() => {
    if (swap) return
    for (const node of box.current?.children ?? []) if (node instanceof HTMLElement && node.dataset.move) node.dataset.wide = String(node.offsetWidth)
  })
  return box
}

/** Changes the page in one movement. Anything with the same `viewTransitionName` before and after grows from one into the other. */
export function morph(change: () => void) {
  if (calm() || !document.startViewTransition) return change()
  document.startViewTransition(() => flushSync(change))
}
