import { useRef, useState } from 'react'
import { type Hsv, hsvToHex, isHex, toHsv } from '@/lib/colour'
import { tr } from '@/lib/i18n'
import { type FieldLook, TextField } from './field'
import { PopBox } from './popover'

type Props = FieldLook & {
  label: string
  /** A colour such as #1f3fb5. */
  value: string
  onChange: (value: string) => void
  /** Colours to offer first, such as your brand's. */
  ready?: { name: string; value: string }[]
  hint?: string
  error?: string
  disabled?: boolean
  className?: string
}

/** Type a code, choose a ready colour, or mix one. */
export function ColourField({ value, onChange, ready, error, ...rest }: Props) {
  const [draft, setDraft] = useState<string>()
  const [open, setOpen] = useState(false)
  const [mix, setMix] = useState<Hsv>(() => toHsv(isHex(value) ? value : '#000000'))
  const typed = draft ?? value
  const apply = (next: Hsv) => {
    setMix(next)
    setDraft(undefined)
    onChange(hsvToHex(next))
  }
  const choose = (hex: string) => {
    setMix(toHsv(hex))
    setDraft(undefined)
    onChange(hex)
  }
  return (
    <TextField
      {...rest}
      dir="ltr"
      spellCheck={false}
      autoComplete="off"
      error={draft !== undefined && !isHex(draft) && !open ? 'Type a code such as #1f3fb5' : error}
      value={typed}
      onValueChange={(text) => {
        const code = `#${text.trim().replace(/^#/, '')}`.toLowerCase()
        if (isHex(code)) choose(code)
        else setDraft(text)
      }}
      before={
        <PopBox
          label={tr('{label}, choose', { label: rest.label })}
          open={open}
          onOpenChange={(next) => {
            setOpen(next)
            if (next && isHex(value) && hsvToHex(mix) !== value) setMix(toHsv(value))
          }}
          trigger={<button type="button" disabled={rest.disabled} aria-label={tr('Choose {label}', { label: rest.label.toLowerCase() })} className="-ms-1 size-6 shrink-0 rounded-md ring-1 ring-ink/15 ring-inset" style={{ background: value }} />}
        >
          <div className="grid w-60 gap-4">
            <Square mix={mix} onChange={apply} />
            <input
              type="range" aria-label={tr('Hue')} min={0} max={359} value={Math.round(mix[0])} onChange={(e) => apply([Number(e.target.value), mix[1], mix[2]])} dir="ltr"
              className="h-3 w-full cursor-pointer appearance-none rounded-full bg-[linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)] [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent [&::-moz-range-thumb]:shadow-[0_0_0_1px_#0006] [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_#0006]"
            />
            {ready && (
              <ul aria-label={tr('Ready colours')} className="flex flex-wrap gap-2">
                {ready.map((r) => <li key={r.value}><button type="button" aria-label={r.name} title={r.name} aria-pressed={r.value === value} onClick={() => choose(r.value)} style={{ background: r.value }} className="block size-7 rounded-full ring-1 ring-ink/15 ring-inset outline-offset-3 aria-pressed:shadow-[0_0_0_2px_var(--pop),0_0_0_4px_var(--act)]" /></li>)}
              </ul>
            )}
          </div>
        </PopBox>
      }
    />
  )
}

const near = (n: number) => Math.min(1, Math.max(0, n))

/** Across is strength, up is brightness. The arrow keys move it, and Shift takes bigger steps. */
function Square({ mix: [hue, strength, brightness], onChange }: { mix: Hsv; onChange: (mix: Hsv) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const from = (e: React.PointerEvent) => {
    const at = box.current?.getBoundingClientRect()
    if (at) onChange([hue, near((e.clientX - at.left) / at.width), near(1 - (e.clientY - at.top) / at.height)])
  }
  return (
    <div
      ref={box}
      role="slider"
      tabIndex={0}
      aria-label={tr('Strength and brightness')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(strength * 100)}
      aria-valuetext={tr('Strength {Math}, brightness {Math2}', { Math: Math.round(strength * 100), Math2: Math.round(brightness * 100) })}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        from(e)
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && from(e)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 0.1 : 0.01
        const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key]
        if (!by) return
        e.preventDefault()
        onChange([hue, near(strength + (by[0] ?? 0)), near(brightness + (by[1] ?? 0))])
      }}
      className="relative h-36 cursor-crosshair touch-none rounded-lg"
      style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(${hue} 100% 50%)` }}
    >
      <i className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_#0006]" style={{ left: `${strength * 100}%`, top: `${(1 - brightness) * 100}%` }} />
    </div>
  )
}
