import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { useSettings } from '@/lib/settings'
import { type Spot, spots } from './toast'

/** "Top left" where people read from left to right, and "Top right" for the same spot where they don't. */
export function spotName(spot: Spot, dir: 'ltr' | 'rtl') {
  const [edge, side] = spot.split('-')
  const at = !side ? 'middle' : (side === 'start') === (dir === 'ltr') ? 'left' : 'right'
  return {
    top: { left: tr('Top left'), middle: tr('Top middle'), right: tr('Top right') },
    bottom: { left: tr('Bottom left'), middle: tr('Bottom middle'), right: tr('Bottom right') },
  }[edge === 'top' ? 'top' : 'bottom'][at]
}

/** A small screen to choose where messages appear. */
export function SpotPicker({ label, value, onChange }: { label: string; value: Spot; onChange: (spot: Spot) => void }) {
  const [{ dir }] = useSettings()
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <RadioGroup aria-label={label} value={value} onValueChange={(v) => onChange(v as Spot)} className="grid h-28 w-54 max-w-full grid-cols-3 grid-rows-2 rounded-xl bg-side p-1 ring-1 ring-edge/60">
        {spots.map((s) => (
          <Radio.Root
            key={s}
            value={s}
            aria-label={spotName(s, dir)}
            title={spotName(s, dir)}
            className={cx('group flex cursor-pointer justify-center rounded-lg p-1.5 hover:bg-fill', s.startsWith('top') ? 'items-start' : 'items-end')}
          >
            <i aria-hidden className="h-3.5 w-full rounded-[4px] bg-panel ring-1 ring-edge/70 ring-inset group-data-checked:bg-act group-data-checked:ring-act" />
          </Radio.Root>
        ))}
      </RadioGroup>
      <span aria-hidden className="text-ink-2">{spotName(value, dir)}</span>
    </div>
  )
}
