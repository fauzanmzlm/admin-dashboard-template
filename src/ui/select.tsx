import { Select as Base } from '@base-ui/react/select'
import { CaretUpDownIcon, CheckIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'

export type Option<T extends string> = { value: T; label: string; art?: ReactNode; disabled?: boolean }

type Props<T extends string> = {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  hideLabel?: boolean
  disabled?: boolean
  className?: string
}

export function Select<T extends string>({ label, options, value, onChange, hideLabel, disabled, className }: Props<T>) {
  const chosen = options.find((o) => o.value === value)
  return (
    <Base.Root items={options} value={value} onValueChange={(next) => next !== null && onChange(next as T)} disabled={disabled}>
      <div className={cx('grid grid-cols-[minmax(0,1fr)] gap-1.5', className)}>
        <Base.Label className={hideLabel ? 'sr-only' : 'font-[560]'}>{label}</Base.Label>
        <Base.Trigger className="flex h-10 min-w-0 items-center gap-2 rounded-lg bg-panel px-3 text-start ring-1 ring-inset ring-edge/70 hover:bg-fill data-disabled:opacity-45">
          {chosen?.art}
          <Base.Value className="flex-1 truncate" />
          <CaretUpDownIcon className="text-ink-3" aria-hidden />
        </Base.Trigger>
      </div>
      <Base.Portal>
        <Base.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none">
          <Base.Popup className="pop-motion max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto rounded-xl bg-pop p-1 shadow-pop outline-none">
            <Base.List>
              {options.map((o) => (
                <Base.Item
                  key={o.value}
                  value={o.value}
                  disabled={o.disabled}
                  className="flex h-9 cursor-default items-center gap-2 rounded-lg px-2.5 outline-none data-disabled:text-ink-3 data-disabled:opacity-60 data-highlighted:bg-fill"
                >
                  {o.art}
                  <Base.ItemText className="flex-1 pe-4">{o.label}</Base.ItemText>
                  <Base.ItemIndicator>
                    <CheckIcon weight="bold" aria-hidden />
                  </Base.ItemIndicator>
                </Base.Item>
              ))}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
