import { useState } from 'react'
import { type TileId, tiles } from '@/demo/tiles'
import { Floor } from '@/demo/floor'
import { count, hhmm } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { RadioPick } from '@/ui/radio'
import { Slider } from '@/ui/slider'

const COLD = 20
/** The share of a firing spent climbing, and where the hold at the top ends. */
const TOP = 0.5
const HELD = 0.62
const heatAt = (share: number, peak: number) => {
  if (share < TOP) return COLD + (peak - COLD) * (1 - (1 - share / TOP) ** 1.7)
  if (share < HELD) return peak
  return COLD + (peak - COLD) * (1 - (share - HELD) / (1 - HELD)) ** 1.9
}
const words = (share: number, heat: number) => {
  if (share === 0) return tr('The glaze goes on as a pale powder. It looks nothing like the finished tile.')
  if (share < TOP) return heat < 500 ? tr('The last water leaves the clay. Too fast, and the tile cracks.') : tr('The clay starts to glow, and the glaze begins to melt.')
  if (share < HELD) return tr('We hold the heat here. The glaze turns to glass and takes its colour.')
  if (share < 1) return heat > 300 ? tr('The kiln cools by itself. We keep the door shut.') : tr('Nearly there. The colour is set for good.')
  return tr('Cool enough to hold. We check every tile by hand.')
}

/** Drag through one firing and watch the tile change. */
export function KilnDay() {
  const [tile, setTile] = useState<TileId>('telaga')
  const [share, setShare] = useState(0.56)
  const { heat: peak, hours, name } = tiles[tile]
  const heat = heatAt(share, peak)
  const glow = Math.max(0, (heat - 450) / (peak - 450))
  const raw = share < TOP ? 1 - Math.max(0, (share - 0.3) / (TOP - 0.3)) : 0
  const line = Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${(i / 60) * 100} ${50 - (heatAt(i / 60, peak) / 1200) * 46}`).join('')

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
      <div className="relative aspect-square overflow-hidden rounded-2xl">
        <Floor tile={tile} cols={2} rows={2} className="absolute inset-0 size-full" />
        <div aria-hidden className="absolute inset-0 bg-[#D8D2C4]" style={{ opacity: raw * 0.82 }} />
        <div aria-hidden className="absolute inset-0 bg-[#F0581A] mix-blend-multiply" style={{ opacity: glow * 0.7 }} />
        <div aria-hidden className="absolute inset-0 bg-[#FF8A2B]" style={{ opacity: glow * 0.5 }} />
      </div>
      <div>
        <p><output className="text-5xl font-[520] tracking-[-0.03em] sm:text-7xl">{count(Math.round(heat / 10) * 10)} °C</output></p>
        <p className="mt-3 min-h-13 max-w-md text-lg leading-snug text-ink-2">{words(share, heat)}</p>
        <svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden className="mt-4 h-28 w-full overflow-visible rtl:-scale-x-100">
          <path d={line} fill="none" stroke="var(--edge)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d={line} fill="none" stroke="var(--chart-4)" strokeWidth="3" vectorEffect="non-scaling-stroke" style={{ clipPath: `inset(-5px ${100 - share * 100}% -5px -5px)` }} />
        </svg>
        <Slider label={tr('Time in the kiln')} value={share} onChange={setShare} min={0} max={1} step={0.01} format={(n) => tr('{n} of {hours}', { n: hhmm(n * hours), hours: hhmm(hours) })} />
        <div className="mt-6"><RadioPick label={tr('Tile')} look="chips" value={tile} onChange={setTile} options={(['telaga', 'sireh', 'kenanga', 'senja'] as const).map((id) => ({ value: id, label: tiles[id].name }))} /></div>
        <p className="sr-only">{tr('{name} is fired at up to {peak} degrees.', { name, peak })}</p>
      </div>
    </div>
  )
}
