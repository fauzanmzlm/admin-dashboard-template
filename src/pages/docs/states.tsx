import { useEffect, useRef } from 'react'
import type { State } from './types'

const ID = 'held-states'

/**
 * Browsers only show the pointed-at and focused looks while they happen. This copies the page's own
 * styles, and lets `.held-pointed` and `.held-focus` switch them on. So these are the real styles, not drawings.
 */
function useHeldStates() {
  useEffect(() => {
    if (document.getElementById(ID)) return
    const rules = [...document.styleSheets].flatMap((sheet) => {
      try {
        return [...sheet.cssRules].map((r) => r.cssText)
      } catch {
        // A sheet from another website can't be read.
        return []
      }
    })
    const style = document.createElement('style')
    style.id = ID
    style.textContent = rules
      .filter((r) => /:hover|:focus/.test(r))
      .join('\n')
      .replaceAll(/@media \(hover: ?hover\)/g, '@media all')
      .replaceAll(':hover', ':is(:hover, .held-pointed *)')
      .replaceAll(':focus-visible', ':is(:focus-visible, .held-focus)')
      .replaceAll(':focus-within', ':is(:focus-within, :has(.held-focus))')
    document.head.append(style)
    return () => style.remove()
  }, [])
}

/** Every look of a control at once, in both themes. They are pictures of the control, so nothing here can be used. */
export function States({ states }: { states: State[] }) {
  useHeldStates()
  const box = useRef<HTMLDivElement>(null)
  // Only one control can have the keyboard, so mark the one that Tab would reach.
  useEffect(() => {
    for (const figure of box.current?.querySelectorAll('.held-focused') ?? []) {
      const all = [...figure.querySelectorAll('input, textarea, button, a, [role=radio], [role=checkbox], [role=switch]')].filter((e) => !e.closest('[aria-hidden=true]'))
      const first = all.find((e) => e.matches('input, textarea, [aria-checked=true], [aria-selected=true]')) ?? all[0]
      first?.classList.add('held-focus')
    }
  }, [])
  return (
    <section aria-label="States" className="mt-12">
      <h2>States</h2>
      <p className="mt-0.5 text-ink-2">Side by side in light and dark, to compare. Try the working ones above.</p>
      <div ref={box} className="mt-3 grid gap-4 xl:grid-cols-2">
        {(['light', 'dark'] as const).map((mode) => (
          <div key={mode} data-theme={mode} className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(11rem,100%),1fr))] content-start gap-x-6 gap-y-6 rounded-xl bg-bg p-5 text-ink ring-1 ring-line sm:p-6">
            {states.map((s) => (
              <figure key={s.name} className="flex min-w-0 flex-col gap-2.5">
                <figcaption className="text-[0.8125rem] text-ink-2">{s.name}</figcaption>
                <div inert className={s.like && `held-${s.like}`}>{s.show}</div>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
