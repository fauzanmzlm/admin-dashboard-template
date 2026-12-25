import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { StarIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'

type Props = {
  label: string
  value?: number
  onChange: (value: number) => void
  /** What each star means, from worst to best. Its length sets how many there are. */
  words?: string[]
  hideLabel?: boolean
  error?: string
  disabled?: boolean
}

/** Stars people can give. The word beside them says what the choice means. */
export function Rating({ label, value, onChange, words = [tr('Bad'), tr('Poor'), tr('Fine'), tr('Good'), tr('Great')], hideLabel, error, disabled }: Props) {
  const [over, setOver] = useState<number>()
  const shown = over ?? value ?? 0
  return (
    <div className={cx(disabled && 'opacity-45')}>
      <p aria-hidden className={hideLabel ? 'hidden' : 'mb-1.5 font-[560]'}>{label}</p>
      <div className="flex items-center gap-3">
        <RadioGroup aria-label={label} aria-invalid={error ? true : undefined} disabled={disabled} value={value ?? null} onValueChange={(v) => v && onChange(Number(v))} onPointerLeave={() => setOver(undefined)} className="-ms-1 flex">
          {words.map((w, i) => (
            <Radio.Root key={w} value={i + 1} aria-label={`${i + 1}, ${w}`} onPointerEnter={(e) => e.pointerType === 'mouse' && !disabled && setOver(i + 1)} className="cursor-pointer rounded-md p-1 data-disabled:cursor-default">
              <StarIcon aria-hidden size={24} weight={i < shown ? 'fill' : 'regular'} className={i < shown ? 'text-chart-2' : 'text-edge'} />
            </Radio.Root>
          ))}
        </RadioGroup>
        <span aria-hidden className="text-ink-2">{words[shown - 1]}</span>
      </div>
      {error && <p role="alert" className="mt-1 text-[0.8125rem] text-bad">{error}</p>}
    </div>
  )
}

/** Stars that only show a score, down to part of a star. */
export function Stars({ value, of = 5, size = 16 }: { value: number; of?: number; size?: number }) {
  const row = (weight: 'fill' | 'regular') => Array.from({ length: of }, (_, i) => <StarIcon key={i} size={size} weight={weight} className="shrink-0" />)
  return (
    <span role="img" aria-label={tr('{value} out of {of} stars', { value, of })} className="relative inline-flex text-edge">
      {row('regular')}
      <span className="absolute inset-y-0 start-0 flex overflow-hidden text-chart-2" style={{ width: `${(value / of) * 100}%` }}>{row('fill')}</span>
    </span>
  )
}
