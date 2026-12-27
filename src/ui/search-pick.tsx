import { Combobox as Base } from '@base-ui/react/combobox'
import { CaretUpDownIcon, CheckIcon, XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { FieldFrame, fieldBox, type FieldLook } from './field'

export type Choice = { value: string; label: string; note?: string; art?: ReactNode; /** Choices with the same group sit under one heading. */ group?: string }
type Common = FieldLook & {
  label: string
  options: Choice[]
  placeholder?: string
  /** Said when nothing matches. */
  none?: string
  hint?: string
  error?: string
  disabled?: boolean
  hideLabel?: boolean
  className?: string
}

type Group = { value: string; items: Choice[] }
const grouped = (options: Choice[]): Group[] => [...Map.groupBy(options, (o) => o.group ?? '')].map(([value, items]) => ({ value, items }))
const same = (a: Choice, b: Choice) => a.value === b.value

function List({ none }: { none: string }) {
  return (
    <Base.Portal>
      <Base.Positioner sideOffset={6} className="z-50 outline-none">
        <Base.Popup className="pop-motion max-h-[min(var(--available-height),20rem)] w-(--anchor-width) min-w-48 overflow-y-auto overscroll-contain rounded-xl bg-pop p-1 shadow-pop outline-none">
          <Base.Empty><p className="px-2.5 py-2 text-ink-2">{none}</p></Base.Empty>
          <Base.List>
            {(group: Group) => (
              <Base.Group key={group.value} items={group.items} className="not-first:mt-1">
                {group.value && <Base.GroupLabel className="px-2.5 pt-2 pb-1 text-[0.8125rem] text-ink-2">{group.value}</Base.GroupLabel>}
                <Base.Collection>
                  {(o: Choice) => (
                    <Base.Item key={o.value} value={o} className="flex min-h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 py-1.5 outline-none data-highlighted:bg-fill">
                      {o.art}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{o.label}</span>
                        {o.note && <span className="block truncate text-[0.8125rem] text-ink-2">{o.note}</span>}
                      </span>
                      <Base.ItemIndicator><CheckIcon weight="bold" aria-hidden /></Base.ItemIndicator>
                    </Base.Item>
                  )}
                </Base.Collection>
              </Base.Group>
            )}
          </Base.List>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  )
}

/** Type to find one from a long list. */
export function SearchPick({ options, value, onChange, placeholder, none = tr('Nothing matches. Try fewer letters.'), ...frame }: Common & { value?: string; onChange: (value?: string) => void }) {
  const chosen = options.find((o) => o.value === value) ?? null
  return (
    <Base.Root items={grouped(options)} value={chosen} onValueChange={(o) => onChange(o?.value)} isItemEqualToValue={same} disabled={frame.disabled} autoHighlight>
      <FieldFrame {...frame}>
        <Base.InputGroup className={cx('flex h-(--field) items-center gap-2 ps-3 pe-1', fieldBox(frame.error, frame.disabled, frame.good ? 'good' : undefined))}>
          {chosen?.art}
          <Base.Input placeholder={placeholder} className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-3" />
          {chosen && <Base.Clear aria-label={tr('Clear {label}', { label: frame.label })} className="grid size-[calc(var(--field)-0.5rem)] place-items-center rounded-md hover:bg-fill"><XIcon aria-hidden /></Base.Clear>}
          <Base.Trigger aria-label={tr('Show choices for {label}', { label: frame.label })} className="grid size-[calc(var(--field)-0.5rem)] place-items-center rounded-md text-ink-3 hover:bg-fill"><CaretUpDownIcon aria-hidden /></Base.Trigger>
        </Base.InputGroup>
      </FieldFrame>
      <List none={none} />
    </Base.Root>
  )
}

/** Type to find several. The list stays open, so people can pick a few in a row. */
export function SearchPickMany({ options, value, onChange, placeholder, none = tr('Nothing matches. Try fewer letters.'), ...frame }: Common & { value: string[]; onChange: (value: string[]) => void }) {
  const chosen = value.flatMap((v) => options.find((o) => o.value === v) ?? [])
  return (
    <Base.Root
      multiple
      items={grouped(options)}
      value={chosen}
      onValueChange={(all) => onChange(all.map((o) => o.value))}
      onOpenChange={(open, details) => !open && details.reason === 'item-press' && details.cancel()}
      isItemEqualToValue={same}
      disabled={frame.disabled}
    >
      <FieldFrame {...frame}>
        <Base.InputGroup className={cx('min-h-(--field) cursor-text p-1', fieldBox(frame.error, frame.disabled, frame.good ? 'good' : undefined))}>
          <Base.Chips aria-label={chosen.length ? tr('Chosen for {label}', { label: frame.label }) : undefined} className="flex flex-wrap items-center gap-1">
            {chosen.map((o) => (
              <Base.Chip key={o.value} aria-label={o.label} className="flex h-[calc(var(--field)-0.5rem)] max-w-full items-center gap-1.5 rounded-md bg-fill ps-2 outline-none focus-within:bg-fill-strong data-highlighted:bg-fill-strong">
                {o.art}
                <span className="truncate">{o.label}</span>
                <Base.ChipRemove aria-label={tr('Remove {label}', { label: o.label })} className="grid size-[calc(var(--field)-0.5rem)] place-items-center rounded-md hover:bg-fill-strong"><XIcon size={12} aria-hidden /></Base.ChipRemove>
              </Base.Chip>
            ))}
            <Base.Input placeholder={chosen.length ? undefined : placeholder} className="h-[calc(var(--field)-0.5rem)] min-w-24 flex-1 bg-transparent px-2 outline-none placeholder:text-ink-3" />
          </Base.Chips>
        </Base.InputGroup>
      </FieldFrame>
      <List none={none} />
    </Base.Root>
  )
}
