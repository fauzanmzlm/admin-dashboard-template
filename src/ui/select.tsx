import { Select as Base } from '@base-ui/react/select'
import { CaretUpDownIcon, CheckIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { FieldFrame, fieldBox, type FieldLook } from './field'

export type Option<T extends string> = { value: T; label: string; art?: ReactNode; disabled?: boolean; /** Choices with the same group sit under one heading. */ group?: string }

type Props<T extends string> = FieldLook & {
  label: string
  options: Option<T>[]
  /** Leave it out until someone chooses. */
  value?: T
  onChange: (value: T) => void
  /** Shown until someone chooses. */
  placeholder?: string
  hint?: string
  error?: string
  hideLabel?: boolean
  disabled?: boolean
  className?: string
}

export function Select<T extends string>({ label, options, value, onChange, placeholder = tr('Choose one'), ...frame }: Props<T>) {
  const chosen = options.find((o) => o.value === value)
  const item = (o: Option<T>) => (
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
  )
  return (
    <Base.Root items={options} value={value ?? null} onValueChange={(next) => next !== null && onChange(next as T)} disabled={frame.disabled}>
      <FieldFrame label={label} {...frame} labelled={(look) => <Base.Label className={look}>{label}</Base.Label>}>
        <Base.Trigger className={cx('flex h-(--field) min-w-0 items-center gap-2 px-3 text-start hover:bg-fill', fieldBox(frame.error, frame.disabled, frame.good ? 'good' : undefined))}>
          {chosen?.art}
          <Base.Value placeholder={placeholder} className="flex-1 truncate data-placeholder:text-ink-3" />
          <CaretUpDownIcon className="text-ink-3" aria-hidden />
        </Base.Trigger>
      </FieldFrame>
      <Base.Portal>
        <Base.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50 outline-none">
          <Base.Popup className="pop-motion max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto rounded-xl bg-pop p-1 shadow-pop outline-none">
            <Base.List>
              {[...Map.groupBy(options, (o) => o.group)].map(([group, all]) =>
                group ? (
                  <Base.Group key={group} className="not-first:mt-1">
                    <Base.GroupLabel className="px-2.5 pt-2 pb-1 text-[0.8125rem] text-ink-2">{group}</Base.GroupLabel>
                    {all.map(item)}
                  </Base.Group>
                ) : (
                  all.map(item)
                ),
              )}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
