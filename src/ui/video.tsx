import { PlayIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

const ratios = { wide: 'aspect-video', square: 'aspect-square', tall: 'aspect-9/16' }

type EmbedProps = {
  title: string
  /** The number or code in the video's address. */
  id: string
  from: 'youtube' | 'vimeo'
  cover: ReactNode
  ratio?: keyof typeof ratios
}

/** Shows a cover first. YouTube or Vimeo is only contacted when someone presses play. */
export function EmbedVideo({ title, id, from, cover, ratio = 'wide' }: EmbedProps) {
  const [on, setOn] = useState(false)
  const src = from === 'youtube' ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1` : `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`
  return (
    <div className={cx('relative w-full overflow-hidden rounded-xl bg-fill', ratios[ratio])}>
      {on ? (
        <iframe src={src} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="absolute inset-0 size-full border-0" />
      ) : (
        <button type="button" aria-label={tr('Play {title}', { title })} onClick={() => setOn(true)} className="group absolute inset-0 size-full -outline-offset-4">
          <span aria-hidden className="absolute inset-0 overflow-hidden">{cover}</span>
          <span aria-hidden className="absolute start-1/2 top-1/2 grid size-16 -translate-1/2 place-items-center rounded-full bg-act text-on-act shadow-pop transition-transform duration-150 group-hover:scale-105 rtl:translate-x-1/2">
            <PlayIcon size={26} weight="fill" />
          </span>
        </button>
      )}
    </div>
  )
}

type VideoProps = { title: string; src: string; poster?: string; captions?: string; ratio?: keyof typeof ratios }

/** A file you host yourself. `captions` is a .vtt file. */
export function Video({ title, src, poster, captions, ratio = 'wide' }: VideoProps) {
  return (
    <video controls playsInline preload="metadata" aria-label={title} poster={poster} className={cx('w-full rounded-xl bg-black object-cover', ratios[ratio])}>
      <source src={src} type="video/mp4" />
      {captions && <track kind="captions" src={captions} srcLang="en" label={tr('English')} default />}
    </video>
  )
}
