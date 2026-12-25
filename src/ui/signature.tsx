import { useId, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { fieldBox, TextField } from './field'

/** Drawn lines, or a typed name for anyone who can't draw one. */
export type Signed = { lines: string[] } | { name: string }
export const isSigned = (s: Signed) => ('name' in s ? s.name.trim().length > 1 : s.lines.length > 0)

type Props = { label: string; value: Signed; onChange: (value: Signed) => void; hint?: string; error?: string }

/** Sign with a mouse, a finger or a pen, or type a name instead. */
export function Signature({ label, value, onChange, hint = tr('Draw with your finger, a pen or the mouse'), error }: Props) {
  const id = useId()
  const box = useRef<SVGSVGElement>(null)
  const [now, setNow] = useState('')
  // Pressing the button to type takes the keyboard to the field.
  const [pressed, setPressed] = useState(false)
  const typing = 'name' in value
  const lines = typing ? [] : value.lines
  // The drawing area is always 480 by 160, however wide it is on screen.
  const spot = (e: React.PointerEvent) => {
    const at = box.current?.getBoundingClientRect()
    return at ? `${(((e.clientX - at.left) / at.width) * 480).toFixed(1)} ${(((e.clientY - at.top) / at.height) * 160).toFixed(1)}` : '0 0'
  }
  const end = () => {
    if (now) onChange({ lines: [...lines, now] })
    setNow('')
  }
  return (
    <div role="group" aria-labelledby={id} className="grid w-full max-w-md gap-1.5">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <span id={id} className="font-[560]">{label}</span>
        <Button look="quiet" size="small" onClick={() => { setPressed(true); onChange(typing ? { lines: [] } : { name: '' }) }}>{typing ? tr('Draw it') : tr('Type it instead')}</Button>
      </div>
      {typing ? (
        <>
          <TextField hideLabel autoFocus={pressed} label={tr('Your full name')} placeholder={tr('Your full name')} autoComplete="name" value={value.name} onValueChange={(name) => onChange({ name })} error={error} />
          <p aria-hidden className="flex min-h-20 items-center overflow-hidden rounded-lg bg-side px-4 font-serif text-3xl text-nowrap italic">{value.name}</p>
        </>
      ) : (
        <>
          <div className={cx('relative', fieldBox(error))}>
            <svg
              ref={box}
              viewBox="0 0 480 160"
              role="img"
              aria-label={lines.length ? tr('Your signature') : tr('Empty, sign here')}
              className="block w-full cursor-crosshair touch-none"
              onPointerDown={(e) => {
                if (e.button) return
                e.currentTarget.setPointerCapture(e.pointerId)
                const at = spot(e)
                setNow(`M${at}L${at}`)
              }}
              onPointerMove={(e) => {
                if (!now) return
                // Fast pens report several points at once. Using them all keeps curves round.
                const all = e.nativeEvent.getCoalescedEvents?.() ?? []
                const points = (all.length ? all : [e]).map((p) => spot(p as React.PointerEvent))
                setNow((d) => `${d}L${points.join('L')}`)
              }}
              onPointerUp={end}
              onPointerCancel={end}
            >
              <path d="M32 124H448" className="stroke-line" strokeWidth="1.5" />
              {[...lines, now].map((d, i) => d && <path key={i} d={d} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" />)}
            </svg>
            {lines.length > 0 && (
              <div className="absolute end-2 top-2 flex gap-1">
                <Button look="secondary" size="small" onClick={() => onChange({ lines: lines.slice(0, -1) })}>{tr('Undo')}</Button>
                <Button look="secondary" size="small" onClick={() => onChange({ lines: [] })}>{tr('Clear')}</Button>
              </div>
            )}
          </div>
          <p role={error ? 'alert' : undefined} className={cx('text-[0.8125rem]', error ? 'text-bad' : 'text-ink-3')}>{error ?? hint}</p>
        </>
      )}
    </div>
  )
}
