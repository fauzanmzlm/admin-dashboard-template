import { ArrowClockwiseIcon, ImageIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { type Crop, cut, hold, middle, scaleOf, type Size } from '@/lib/crop'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { Dialog } from './dialog'
import { Slider } from './slider'

const shapes = { round: { ratio: 1, box: 'size-20 rounded-full' }, square: { ratio: 1, box: 'size-24 rounded-xl' }, wide: { ratio: 16 / 9, box: 'aspect-video w-52 rounded-xl' } }

type Props = {
  label: string
  /** The address of the picture now. */
  value?: string
  /** Gets an address to show at once, and the file to send to your server. */
  onChange: (src?: string, file?: Blob) => void
  shape?: keyof typeof shapes
  /** How wide the finished picture is, in pixels. */
  width?: number
  /** The largest file, in megabytes. */
  limit?: number
  hint?: string
  /** Stands in while there is no picture, such as someone's initials. */
  empty?: ReactNode
  className?: string
}

/** Choose a picture, then move and zoom it until it fits the frame. */
export function PictureField({ label, value, onChange, shape = 'square', width = 640, limit = 10, hint, empty, className }: Props) {
  const [chosen, setChosen] = useState<string>()
  const [problem, setProblem] = useState<string>()
  const input = useRef<HTMLInputElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()
  const { ratio, box } = shapes[shape]
  const take = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return setProblem(tr('Choose a picture, such as a JPG or PNG.'))
    if (file.size > limit * 1e6) return setProblem(tr('This picture is too big. The most is {limit} MB.', { limit }))
    setProblem(undefined)
    setChosen(URL.createObjectURL(file))
  }
  const close = () => {
    if (chosen) URL.revokeObjectURL(chosen)
    setChosen(undefined)
    button.current?.focus()
  }
  return (
    <div
      role="group"
      aria-labelledby={id}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        take(e.dataTransfer.files[0])
      }}
      className={cx('min-w-0', className)}
    >
      <p id={id} className="font-[560]">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <span className={cx('grid shrink-0 place-items-center overflow-hidden bg-fill text-ink-3 ring-1 ring-line', box)}>
          {value ? <img src={value} alt="" className="size-full object-cover" /> : (empty ?? <ImageIcon aria-hidden className="size-6" />)}
        </span>
        <div className="grid justify-items-start gap-1.5">
          <div className="flex flex-wrap gap-2">
            <Button ref={button} look="secondary" size="small" onClick={() => input.current?.click()}>{value ? tr('Change picture') : tr('Choose picture')}</Button>
            {value && <Button look="quiet" size="small" onClick={() => { onChange(undefined); button.current?.focus() }}>{tr('Remove')}</Button>}
          </div>
          <p className="text-[0.8125rem] text-ink-3">{hint ?? tr('Or drop one here, up to {limit} MB.', { limit })}</p>
          <p role="alert" className="flex items-center gap-1.5 text-[0.8125rem] text-bad empty:hidden">{problem && <><WarningCircleIcon weight="fill" aria-hidden />{problem}</>}</p>
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" hidden aria-label={label} onChange={(e) => { take(e.target.files?.[0]); e.target.value = '' }} />
      {chosen && (
        <CropWindow
          src={chosen} ratio={ratio} round={shape === 'round'} width={width} onClose={close}
          onFail={() => { close(); setProblem(tr('This picture can\'t be opened. Try another one.')) }}
          onDone={(file) => { onChange(URL.createObjectURL(file), file); close() }}
        />
      )}
    </div>
  )
}

function CropWindow({ src, ratio, round, width, onClose, onDone, onFail }: { src: string; ratio: number; round: boolean; width: number; onClose: () => void; onDone: (file: Blob) => void; onFail: () => void }) {
  const [size, setSize] = useState<Size>()
  const [crop, setCrop] = useState<Crop>(middle)
  const image = useRef<HTMLImageElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const from = useRef<{ x: number; y: number; crop: Crop }>(undefined)
  const change = (part: Partial<Crop>) => size && setCrop((now) => hold(size, ratio, { ...now, ...part }))

  // React listens to the wheel passively, so the page would scroll too.
  useEffect(() => {
    const el = frame.current
    if (!el || !size) return
    const turn = (e: WheelEvent) => {
      e.preventDefault()
      setCrop((now) => hold(size, ratio, { ...now, zoom: Math.min(4, Math.max(1, now.zoom * Math.exp(-e.deltaY / 400))) }))
    }
    el.addEventListener('wheel', turn, { passive: false })
    return () => el.removeEventListener('wheel', turn)
  }, [size, ratio])

  const keys = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.02
    const go = { ArrowLeft: { x: crop.x - step }, ArrowRight: { x: crop.x + step }, ArrowUp: { y: crop.y - step }, ArrowDown: { y: crop.y + step } }[e.key]
    if (!go) return
    e.preventDefault()
    change(go)
  }
  const drag = (e: PointerEvent) => {
    const start = from.current
    const wide = frame.current?.clientWidth
    if (start && wide) change({ x: start.crop.x + (e.clientX - start.x) / wide, y: start.crop.y + (e.clientY - start.y) / wide })
  }
  const scale = size ? scaleOf(size, ratio, crop).scale : 0
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={tr('Fit the picture')}
      intro={tr('Drag to move it, or use the arrow keys.')}
      actions={
        <>
          <Button look="secondary" onClick={onClose}>{tr('Cancel')}</Button>
          <Button disabled={!size} onClick={() => image.current && void cut(image.current, ratio, crop, width).then(onDone, onFail)}>{tr('Use picture')}</Button>
        </>
      }
    >
      <div className="grid gap-4 pb-1">
        <div
          ref={frame}
          role="group"
          aria-label={tr('Picture in its frame')}
          tabIndex={0}
          dir="ltr"
          onKeyDown={keys}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            from.current = { x: e.clientX, y: e.clientY, crop }
          }}
          onPointerMove={drag}
          onPointerUp={() => (from.current = undefined)}
          onPointerCancel={() => (from.current = undefined)}
          className="relative w-full cursor-move touch-none overflow-hidden rounded-xl bg-fill select-none"
          style={{ aspectRatio: ratio }}
        >
          <img
            ref={image} src={src} alt="" draggable={false} onError={onFail}
            onLoad={(e) => setSize({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
            className="pointer-events-none absolute max-w-none"
            style={size ? { width: `${size.width * scale * 100}%`, left: `${50 + crop.x * 100}%`, top: `${50 + crop.y * ratio * 100}%`, transform: `translate(-50%, -50%) rotate(${crop.turn * 90}deg)` } : { opacity: 0 }}
          />
          <i aria-hidden className={cx('pointer-events-none absolute inset-0 ring-1 ring-white/70 ring-inset', round && 'rounded-full shadow-[0_0_0_100vmax_rgb(0_0_0/0.5)]')} />
        </div>
        <div className="flex items-end gap-4">
          <Slider label={tr('Zoom')} min={1} max={4} step={0.05} value={crop.zoom} onChange={(zoom) => change({ zoom })} format={(n) => `${Math.round(n * 100)}%`} />
          <Button look="secondary" icon aria-label={tr('Turn a quarter')} title={tr('Turn a quarter')} onClick={() => change({ turn: (crop.turn + 1) % 4 })}><ArrowClockwiseIcon aria-hidden /></Button>
        </div>
      </div>
    </Dialog>
  )
}
