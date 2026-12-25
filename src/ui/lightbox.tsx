import { Dialog } from '@base-ui/react/dialog'
import { CaretLeftIcon, CaretRightIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon, XIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type ReactNode, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { Button } from './button'

export type Picture = {
  /** Says what is in the picture. */
  alt: string
  caption?: ReactNode
  /** An image, or anything that fills its box. */
  show: ReactNode
  /** For things people read, scroll or play, such as a page or a video. It can't be zoomed. */
  live?: boolean
}

type Props = {
  pictures: Picture[]
  at?: number
  onChange: (at?: number) => void
  /** What the arrows call them. */
  noun?: string
  /** More buttons at the top. */
  actions?: ReactNode
}

/** Pictures on a full screen. Arrow keys move and Escape closes. Set `at` to open it. */
export function Lightbox({ pictures, at, onChange, noun = 'picture', actions }: Props) {
  const [zoom, setZoom] = useState(false)
  const [last, setLast] = useState(at ?? 0)
  const [{ dir }] = useSettings()
  // Keeps the picture while the box fades out.
  if (at !== undefined && at !== last) {
    setLast(at)
    setZoom(false)
  }
  const picture = pictures[last]
  const go = (by: number) => onChange((last + by + pictures.length) % pictures.length)
  const press = (e: KeyboardEvent) => {
    // Arrow keys move through a video when it has the focus.
    if (e.target instanceof HTMLVideoElement) return
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (by) go(dir === 'rtl' ? -by : by)
  }
  return (
    <Dialog.Root open={at !== undefined} onOpenChange={(open) => { if (!open) { onChange(undefined); setZoom(false) } }}>
      <Dialog.Portal>
        <Dialog.Popup onKeyDown={press} className="fixed inset-0 z-50 flex flex-col bg-bg outline-none transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0">
          <div className="flex h-14 shrink-0 items-center gap-1 px-3">
            <Dialog.Title className="flex-1 px-2 text-sm font-[450] text-ink-2">{tr('{last} of {n}', { last: last + 1, n: pictures.length })}</Dialog.Title>
            {actions}
            {!picture?.live && <Button look="quiet" icon aria-label={zoom ? tr('Zoom out') : tr('Zoom in')} onClick={() => setZoom(!zoom)}>{zoom ? <MagnifyingGlassMinusIcon aria-hidden /> : <MagnifyingGlassPlusIcon aria-hidden />}</Button>}
            <Dialog.Close render={<Button look="quiet" icon aria-label={tr('Close')} />}><XIcon aria-hidden /></Dialog.Close>
          </div>
          <div className="flex min-h-0 flex-1 items-center gap-2 px-3">
            <Button look="quiet" icon size="large" aria-label={tr('Previous {noun}', { noun })} onClick={() => go(-1)}><CaretLeftIcon aria-hidden className="rtl:-scale-x-100" /></Button>
            {picture?.live ? <div key={last} role="region" aria-label={picture.alt} tabIndex={0} className="h-full min-w-0 flex-1 overflow-auto px-1 py-4 -outline-offset-2 sm:px-6">{picture.show}</div> : <div role="group" aria-label={zoom ? tr('Picture, scroll to see the rest') : tr('Picture')} tabIndex={zoom ? 0 : undefined} className={cx('grid h-full min-w-0 flex-1', zoom ? 'overflow-auto' : 'place-items-center overflow-hidden')}>
              {picture && <div role="img" aria-label={picture.alt} onDoubleClick={() => setZoom(!zoom)} className={zoom ? 'aspect-4/3 w-[180vmin]' : 'aspect-4/3 max-h-full w-full max-w-[calc((100dvh-9rem)*4/3)]'}>{picture.show}</div>}
            </div>}
            <Button look="quiet" icon size="large" aria-label={tr('Next {noun}', { noun })} onClick={() => go(1)}><CaretRightIcon aria-hidden className="rtl:-scale-x-100" /></Button>
          </div>
          <div aria-live="polite" className="min-h-18 shrink-0 px-6 py-4 text-center">{picture?.caption}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
