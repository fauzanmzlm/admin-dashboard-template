import { CheckIcon, PauseIcon, PlayIcon, TruckIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import europe from '@/demo/maps/europe-wide.json'
import { road, stops } from '@/demo/places'
import { cx } from '@/lib/cx'
import type { Spot } from '@/lib/place'
import { Button } from '@/ui/button'
import { Slider } from '@/ui/slider'
import { ZoomMap } from '@/ui/zoom-map'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it to answer one question: where is my delivery? Say the answer in words too, because the map alone makes people work it out.',
  examples: [{ show: 'Delivery', title: 'A delivery on its way', note: 'Press play, or drag the time.', wide: true }],
  options: [
    ['road', 'Points along the way, each with the hour the van is there. A tracker in the van can send these.'],
    ['lines', 'Anything drawn on the map itself, in its own units.'],
  ],
}

const end = stops.at(-1)?.hour ?? 0
const days = ['Mon', 'Tue', 'Wed']
const clock = (hour: number) => {
  const minutes = Math.round((hour + 8) * 4) * 15
  return `${days[Math.floor(minutes / 1440)]} ${String(Math.floor((minutes % 1440) / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}
function where(hour: number): Spot {
  const next = road.findIndex((p) => p.hour >= hour)
  const [a, b] = [road[Math.max(0, next - 1)], road[next]]
  if (!a || !b) return [0, 0]
  const part = b.hour === a.hour ? 0 : (hour - a.hour) / (b.hour - a.hour)
  return [a.spot[0] + (b.spot[0] - a.spot[0]) * part, a.spot[1] + (b.spot[1] - a.spot[1]) * part]
}
const line = (spots: Spot[]) => spots.map((s) => s.join()).join(' ')

export function Delivery() {
  const [hour, setHour] = useState(33)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const tick = setInterval(() => setHour((h) => Math.min(end, h + 0.25)), 50)
    return () => clearInterval(tick)
  }, [playing])
  if (playing && hour >= end) setPlaying(false)
  const van = where(hour)
  const next = stops.find((s) => s.hour > hour)
  return (
    <div className="grid w-full gap-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div>
        <ZoomMap
          map={europe}
          label="Route from Porto to Copenhagen"
          fit={road.map((p) => p.spot)}
          className="h-105"
          lines={
            <g fill="none" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
              <polyline points={line(road.map((p) => p.spot))} stroke="var(--edge)" strokeDasharray="1 7" vectorEffect="non-scaling-stroke" />
              <polyline points={line([...road.filter((p) => p.hour < hour).map((p) => p.spot), van])} stroke="var(--chart-1)" vectorEffect="non-scaling-stroke" />
            </g>
          }
        >
          {(at) => (
            <>
              {stops.map((s) => <i key={s.name} aria-hidden className={cx('absolute size-3 -translate-1/2 rounded-full ring-2 ring-panel', s.hour <= hour ? 'bg-chart-1' : 'bg-edge')} style={at(s.spot)} />)}
              <span aria-hidden className="absolute grid size-9 -translate-1/2 place-items-center rounded-full bg-act text-on-act shadow-pop ring-2 ring-panel" style={at(van)}><TruckIcon className="size-5" /></span>
            </>
          )}
        </ZoomMap>
        <div className="mt-4 flex items-end gap-4">
          <Button look="secondary" icon aria-label={playing ? 'Pause' : 'Play the trip'} onClick={() => { if (hour >= end) setHour(0); setPlaying(!playing) }}>{playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}</Button>
          <Slider className="flex-1" label="Time" min={0} max={end} step={0.25} format={clock} value={hour} onChange={(n) => { setPlaying(false); setHour(n) }} />
        </div>
      </div>
      <div>
        <p className="text-lg font-[520]">{next ? `Next stop, ${next.name}` : 'Delivered'}</p>
        <p className="mt-0.5 text-ink-2">{next ? `Due ${next.time}` : `Copenhagen, ${stops.at(-1)?.time}`}</p>
        <ol className="mt-5">
          {stops.map((s, i) => {
            const done = s.hour <= hour
            return (
              <li key={s.name} className="relative flex gap-3 pb-5 last:pb-0">
                {i < stops.length - 1 && <i aria-hidden className={cx('absolute start-2.75 top-6 bottom-0 w-0.5 -translate-x-1/2 rtl:translate-x-1/2', (stops[i + 1]?.hour ?? 0) <= hour ? 'bg-chart-1' : 'bg-line')} />}
                <span className={cx('grid size-5.5 shrink-0 place-items-center rounded-full [&_svg]:size-3', done ? 'bg-chart-1 text-bg' : 'bg-panel ring-1 ring-edge ring-inset')}>{done && <CheckIcon weight="bold" aria-label="Done" />}</span>
                <div className="min-w-0">
                  <p className="font-[560]">{s.name}</p>
                  <p className="text-[0.8125rem] text-ink-2">{s.what}</p>
                  <p className="text-[0.8125rem] text-ink-2">{s.time}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
