import { Popover } from '@base-ui/react/popover'
import { useLayoutEffect, useState } from 'react'
import { tr } from '@/lib/i18n'
import { Button } from './button'

export type TourStop = {
  /** Finds the thing to point at, such as '#new-order'. */
  find: string
  title: string
  words: string
}
type Props = { stops: TourStop[]; at?: number; onChange: (at?: number) => void }

/** Points at real things on the page, one at a time. Escape ends it. */
export function Tour({ stops, at, onChange }: Props) {
  const stop = at === undefined ? undefined : stops[at]
  const [target, setTarget] = useState<Element | null>(null)
  const [box, setBox] = useState<DOMRect>()

  useLayoutEffect(() => {
    const el = stop ? document.querySelector(stop.find) : null
    setTarget(el)
    if (!el) return
    el.scrollIntoView({ block: 'center' })
    const measure = () => setBox(el.getBoundingClientRect())
    measure()
    addEventListener('scroll', measure, true)
    addEventListener('resize', measure)
    return () => {
      removeEventListener('scroll', measure, true)
      removeEventListener('resize', measure)
    }
  }, [stop])

  if (!stop || at === undefined || !target || !box) return null
  const last = at === stops.length - 1
  return (
    <Popover.Root open onOpenChange={(open, why) => !open && why.reason === 'escape-key' && onChange(undefined)}>
      <Popover.Portal>
        <div aria-hidden className="fixed inset-0 z-40">
          {/* The big shadow dims everything except the target. */}
          <div className="absolute rounded-xl shadow-[0_0_0_200vmax_rgb(0_0_0/0.4)] transition-all duration-200" style={{ left: box.left - 6, top: box.top - 6, width: box.width + 12, height: box.height + 12 }} />
        </div>
        <Popover.Positioner key={at} anchor={target} sideOffset={16} collisionPadding={12} className="z-50">
          <Popover.Popup className="w-80 max-w-[calc(100vw-1.5rem)] rounded-xl bg-pop p-4 shadow-pop outline-none">
            <Popover.Title className="font-[560]">{stop.title}</Popover.Title>
            <Popover.Description className="mt-1 text-ink-2">{stop.words}</Popover.Description>
            <div className="mt-4 flex items-center gap-2">
              <span className="flex-1 text-[0.8125rem] text-ink-2">{tr('{at} of {n}', { at: at + 1, n: stops.length })}</span>
              {at > 0 ? <Button look="quiet" size="small" onClick={() => onChange(at - 1)}>{tr('Back')}</Button> : <Button look="quiet" size="small" onClick={() => onChange(undefined)}>{tr('Skip')}</Button>}
              <Button size="small" onClick={() => onChange(last ? undefined : at + 1)}>{last ? tr('Done') : tr('Next')}</Button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
