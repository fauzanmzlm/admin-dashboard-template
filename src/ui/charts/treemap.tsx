import { ArrowLeftIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { squares } from '@/lib/chart-math'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '../button'
import { ChartFrame, palette, TALL } from './frame'
import { useSize } from './plot'

export type Part = { name: string; value: number; colour?: string; /** What is inside. People press the tile to see it. */ parts?: Part[] }
type Props = { label: string; parts: Part[]; format?: (n: number) => string; height?: number; tools?: boolean }

function Tiles({ parts, format, height, colour, onOpen }: { parts: Part[]; format: (n: number) => string; height: number | string; colour?: string; onOpen: (p: Part) => void }) {
  const [box, size] = useSize<HTMLDivElement>()
  const [on, setOn] = useState<string>()
  const sorted = parts.toSorted((a, b) => b.value - a.value)
  const total = sorted.reduce((sum, p) => sum + p.value, 0)
  const places = squares(sorted.map((p) => p.value), size.width, size.height)
  const share = (p: Part) => `${Math.round((p.value / total) * 100)}%`
  const found = sorted.find((p) => p.name === on)
  return (
    <>
      <p data-no-picture className="min-h-6 pe-10 text-ink-2">{found ? `${found.name}: ${format(found.value)}, ${share(found)}` : parts.some((p) => p.parts) ? tr('Press a tile to look inside.') : tr('Point at a tile to read it.')}</p>
      <div ref={box} className="relative mt-2" style={{ height }}>
        {sorted.map((p, i) => {
          const at = places[i]
          if (!at || !size.width) return null
          const own = colour ?? p.colour ?? (palette[parts.indexOf(p)] ?? 'var(--ink-3)')
          // Inside one part every tile has its colour, and the larger ones a bit more of it.
          const much = colour ? 14 + 26 * (p.value / (sorted[0]?.value || 1)) : 30
          const text = at.w > 58 && at.h > 30
          const inside = text && (
            <>
              <span className="block truncate leading-tight font-[560]">{p.name}</span>
              {at.h > 48 && <span className="block truncate text-[0.8125rem]">{at.w > 120 ? `${format(p.value)}, ${share(p)}` : share(p)}</span>}
            </>
          )
          const shared = {
            style: { insetInlineStart: at.x + 1, top: at.y + 1, width: Math.max(1, at.w - 2), height: Math.max(1, at.h - 2), background: `color-mix(in oklab, ${own} ${much + (on === p.name ? 14 : 0)}%, var(--panel))` },
            className: 'absolute overflow-hidden rounded-[5px] p-2 text-start',
            onPointerEnter: () => setOn(p.name),
            onPointerLeave: () => setOn(undefined),
          }
          return p.parts ? (
            <button key={p.name} type="button" onClick={() => onOpen(p)} onFocus={() => setOn(p.name)} onBlur={() => setOn(undefined)} {...shared} className={cx(shared.className, 'flex flex-col items-start justify-start *:max-w-full')}>{inside || <span className="sr-only">{p.name}</span>} <span className="sr-only">{tr('Look inside')}</span></button>
          ) : <div key={p.name} {...shared}>{inside}</div>
        })}
      </div>
    </>
  )
}

/** Parts of a whole as tiles. A bigger tile is a bigger part, and a tile can hold more tiles. */
export function Treemap({ label, parts, format = count, height = 300, tools }: Props) {
  const [path, setPath] = useState<Part[]>([])
  const back = useRef<HTMLButtonElement>(null)
  const here = path.at(-1)
  const shown = here?.parts ?? parts
  const total = shown.reduce((sum, p) => sum + p.value, 0)
  // The tile that was pressed is gone, so the way back takes the focus.
  useEffect(() => { if (path.length) back.current?.focus() }, [path])
  const top = path[0]
  return (
    <ChartFrame label={label} tools={tools} headed numbers={{ head: [tr('Part'), tr('Value'), tr('Share')], rows: shown.toSorted((a, b) => b.value - a.value).map((p) => [p.name, format(p.value), `${Math.round((p.value / total) * 100)}%`]) }}>
      {(tall) => (
        <>
          {here && (
            <div className="mb-1 flex items-center gap-2">
              <Button ref={tall ? undefined : back} look="secondary" size="small" onClick={() => setPath(path.slice(0, -1))} data-no-picture><ArrowLeftIcon aria-hidden className="rtl:-scale-x-100" />{path.at(-2)?.name ?? tr('Everything')}</Button>
              <p className="font-[560]">{here.name}</p>
            </div>
          )}
          <Tiles key={here?.name} parts={shown} format={format} height={tall ? TALL : height} colour={top && (top.colour ?? (palette[parts.indexOf(top)] ?? 'var(--ink-3)'))} onOpen={(p) => setPath([...path, p])} />
        </>
      )}
    </ChartFrame>
  )
}
