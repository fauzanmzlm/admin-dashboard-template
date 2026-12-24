/** A browser sends a click after a drag, sometimes a moment later. This stops that one, and lets the keyboard and the next press through. */
export function swallowClick() {
  const done = new AbortController()
  window.addEventListener('click', (e) => {
    if (!e.detail) return
    e.stopPropagation()
    e.preventDefault()
    done.abort()
  }, { capture: true, signal: done.signal })
  window.addEventListener('pointerdown', () => done.abort(), { capture: true, signal: done.signal })
}
