import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import { Children, type ReactNode, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'

const widths = { 1: 'w-full', 2: 'w-[calc((100%-0.75rem)/2)]', 3: 'w-[calc((100%-1.5rem)/3)] max-sm:w-[72%]' }

type Props = {
  label: string
  /** One child for each slide. */
  children: ReactNode
  /** Slides in view on wide screens. */
  view?: keyof typeof widths
  /** Small pictures that jump to a slide, in the same order. Give each a name. */
  thumbs?: { name: string; art: ReactNode }[]
}

/** Scrolls with the browser, so swiping, trackpads and arrow keys work without a library. It never moves by itself. */
export function Carousel({ label, children, view = 1, thumbs }: Props) {
  const strip = useRef<HTMLUListElement>(null)
  const [at, setAt] = useState(0)
  const slides = Children.toArray(children)
  const last = Math.max(0, slides.length - view)

  const go = (to: number) => {
    const el = strip.current
    const slide = el?.children[Math.min(last, Math.max(0, to))] as HTMLElement | undefined
    if (!el || !slide) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const rtl = getComputedStyle(el).direction === 'rtl'
    const box = el.getBoundingClientRect()
    const target = slide.getBoundingClientRect()
    el.scrollBy({ left: rtl ? target.right - box.right : target.left - box.left, behavior: calm ? 'auto' : 'smooth' })
  }
  const track = () => {
    const el = strip.current
    const first = el?.children[0] as HTMLElement | undefined
    if (!el || !first) return
    setAt(Math.min(last, Math.round(Math.abs(el.scrollLeft) / (first.offsetWidth + 12))))
  }

  return (
    <section aria-label={label} aria-roledescription={tr('carousel')} className="w-full min-w-0">
      <ul
        ref={strip}
        onScroll={track}
        tabIndex={0}
        aria-label={tr('{label}, slides', { label })}
        onKeyDown={(e) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
          if (!step) return
          e.preventDefault()
          go(at + step * (getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1))
        }}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain rounded-xl [scrollbar-width:none]"
      >
        {slides.map((slide, i) => (
          <li key={i} className={cx('shrink-0 snap-start', widths[view])}>{slide}</li>
        ))}
      </ul>
      <div className="mt-3 flex items-center gap-2">
        {thumbs ? (
          <div className="flex flex-1 gap-2 overflow-x-auto p-1">
            {thumbs.map((t, i) => (
              <button key={t.name} type="button" aria-label={tr('Show {name}', { name: t.name })} aria-current={i === at} onClick={() => go(i)} className={cx('size-12 shrink-0 overflow-hidden rounded-lg transition-opacity', i === at ? 'ring-2 ring-ink ring-offset-2 ring-offset-bg' : 'opacity-60 hover:opacity-100')}>
                {t.art}
              </button>
            ))}
          </div>
        ) : (
          <p className="flex-1 text-ink-2" aria-live="polite">{tr('{at} of {last}', { at: at + 1, last: last + 1 })}</p>
        )}
        <Button look="secondary" icon aria-label={tr('Previous')} disabled={at === 0} onClick={() => go(at - 1)}><CaretLeftIcon className="rtl:-scale-x-100" /></Button>
        <Button look="secondary" icon aria-label={tr('Next')} disabled={at >= last} onClick={() => go(at + 1)}><CaretRightIcon className="rtl:-scale-x-100" /></Button>
      </div>
    </section>
  )
}
