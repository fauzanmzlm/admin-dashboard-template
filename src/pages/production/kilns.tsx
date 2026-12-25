import { Popover } from '@base-ui/react/popover'
import { type Firing, now } from '@/demo/data'
import { Tile, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { clock } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { CLOSES, kilns, OPENS } from './schedule'

const at = (hour: number) => `${((hour - OPENS) / (CLOSES - OPENS)) * 100}%`
/** How hot the kiln is across a firing: slow climb, hold at the peak, cool down. */
const heat = 'M0 100C36 98 36 26 50 22L62 22C75 26 80 94 100 100Z'

function Load({ firing: f, cancel }: { firing: Firing; cancel: (f: Firing) => void }) {
  const tile = tiles[f.tile]
  const planned = f.start > now
  const done = f.end <= now
  const elapsed = planned ? 0 : done ? 0 : ((now - f.start) / (f.end - f.start)) * 100
  const state = planned ? tr('Starts at {start}', { start: clock(f.start) }) : done ? tr('Finished at {end}', { end: clock(f.end) }) : tr('Firing, ready at {end}', { end: clock(f.end) })
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={tr('{name} {heat} °C, kiln {kiln}, {start} to {end}. {state}', { name: tile.name, heat: tile.heat, kiln: f.kiln, start: clock(f.start), end: clock(f.end), state })}
        style={{ insetInlineStart: at(f.start), width: `calc(${at(f.end - f.start + OPENS)} - 2px)`, ['--tile' as string]: tile.ink }}
        className={cx(
          'absolute inset-y-0 overflow-hidden rounded-md text-start',
          planned ? 'border-[1.5px] border-dashed border-(--tile) bg-panel' : 'bg-[color-mix(in_oklab,var(--tile)_16%,var(--panel))]',
          done && 'bg-[color-mix(in_oklab,var(--tile)_9%,var(--panel))]',
        )}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full rtl:-scale-x-100" fill="var(--tile)">
          <path d={heat} opacity={planned ? 0.14 : done ? 0.16 : 0.22} />
          {elapsed > 0 && (
            <>
              <path d={heat} opacity={0.5} style={{ clipPath: `inset(0 ${100 - elapsed}% 0 0)` }} />
              <rect y="93" width={elapsed} height="7" />
            </>
          )}
        </svg>
        <span className="relative flex items-center gap-2 px-2">
          <Tile id={f.tile} size={24} className="shrink-0 rounded-[3px]" />
          <span className="min-w-0 leading-[1.2]">
            <span className="block truncate text-[0.8125rem] font-[600]">{tile.name}</span>{' '}
            <span className="block truncate text-xs text-ink-2"><bdi>{tile.heat} °C</bdi></span>
          </span>
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} className="z-30">
          <Popover.Popup className="pop-motion w-64 rounded-xl bg-pop p-4 shadow-pop outline-none">
            <div className="flex items-center gap-3">
              <Tile id={f.tile} size={40} className="rounded-md" />
              <div>
                <Popover.Title className="font-[560]">{tile.name}</Popover.Title>
                <p className="text-[0.8125rem] text-ink-2">{state}</p>
              </div>
            </div>
            <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1 text-[0.8125rem]">
              <dt className="text-ink-2">{tr('Kiln')}</dt><dd className="text-end">{f.kiln}</dd>
              <dt className="text-ink-2">{tr('Time')}</dt><dd className="text-end">{tr('{start} to {end}', { start: clock(f.start), end: clock(f.end) })}</dd>
              <dt className="text-ink-2">{tr('Peak heat')}</dt><dd className="text-end">{tile.heat} °C</dd>
            </dl>
            {planned && (
              <Popover.Close render={<Button look="danger" size="small" className="mt-4 w-full" />} onClick={() => cancel(f)}>
                {tr('Cancel firing')}
              </Popover.Close>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

export function Kilns({ firings, cancel }: { firings: Firing[]; cancel: (f: Firing) => void }) {
  return (
    // On phones the day scrolls sideways and opens at the current time.
    <div
      ref={(el) => {
        if (el && !el.dataset.placed && el.scrollWidth > el.clientWidth) {
          el.dataset.placed = 'yes'
          el.scrollLeft = (document.documentElement.dir === 'rtl' ? -1 : 1) * 200
        }
      }}
      className="-mx-4 overflow-x-auto sm:-mx-6 lg:-mx-10 xl:mx-0 xl:overflow-visible"
      tabIndex={-1}
    >
      <div className="relative grid min-w-[56rem] grid-cols-[5.5rem_1fr] gap-y-2 pe-4 xl:grid-cols-[6rem_1fr] xl:pe-0">
        <div className="relative col-start-2 h-6 text-xs text-ink-3" aria-hidden>
          {[6, 9, 12, 18, 21, 24].map((h) => (
            <span key={h} style={h === 24 ? { insetInlineEnd: 0 } : { insetInlineStart: at(h) }} className={cx('absolute', h !== 6 && h !== 24 && '-translate-x-1/2 rtl:translate-x-1/2')}>
              {clock(h)}
            </span>
          ))}
        </div>
        {kilns.map((kiln) => (
          <div key={kiln} className="contents">
            <div className="sticky start-0 z-10 flex items-center bg-bg font-[560] max-xl:ps-4 sm:max-xl:ps-6 lg:max-xl:ps-10">{tr('Kiln {kiln}', { kiln })}</div>
            <div role="group" aria-label={tr('Kiln {kiln}', { kiln })} className="relative h-11 rounded-md bg-fill">
              {firings.filter((f) => f.kiln === kiln).sort((a, b) => a.start - b.start).map((f) => <Load key={f.id} firing={f} cancel={cancel} />)}
            </div>
          </div>
        ))}
        <div className="pointer-events-none absolute inset-y-0 start-22 end-4 xl:start-24 xl:end-0" aria-hidden>
          <div style={{ insetInlineStart: at(now) }} className="absolute inset-y-0 w-px bg-ink">
            <span className="absolute top-0 start-1/2 -translate-x-1/2 rounded-[5px] bg-ink px-1.5 py-px text-xs whitespace-nowrap font-[560] text-bg rtl:translate-x-1/2">{clock(now)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
