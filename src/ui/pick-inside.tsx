import { Combobox as Base } from '@base-ui/react/combobox'
import { CaretDownIcon, CheckIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { tr } from '@/lib/i18n'

export type Inside = { value: string; label: string; /** Shown in the field once chosen. */ short: string; note?: string }

/** A small searchable list that lives at the start of another field, such as the country of a phone number. */
export function PickInside({ label, options, value, onChange, disabled }: { label: string; options: Inside[]; value: string; onChange: (value: string) => void; disabled?: boolean }) {
  const chosen = options.find((o) => o.value === value) ?? null
  return (
    <Base.Root items={options} value={chosen} onValueChange={(o: Inside | null) => o && onChange(o.value)} isItemEqualToValue={(a, b) => a.value === b.value} itemToStringLabel={(o: Inside) => `${o.label} ${o.note ?? ''} ${o.value}`} disabled={disabled} autoHighlight>
      <Base.Trigger aria-label={`${label}, ${chosen?.label ?? 'none'}`} className="-ms-1.5 flex h-[calc(var(--field)-0.75rem)] shrink-0 items-center gap-1 rounded-md px-1.5 text-ink hover:bg-fill">
        <span className="tabular-nums">{chosen?.short}</span>
        <CaretDownIcon aria-hidden size={12} className="text-ink-3" />
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner sideOffset={10} align="start" className="z-50 outline-none">
          <Base.Popup aria-label={label} className="pop-motion flex max-h-[min(var(--available-height),20rem)] w-72 max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-xl bg-pop shadow-pop outline-none">
            <div className="flex h-11 shrink-0 items-center gap-2 border-b border-line px-3.5">
              <MagnifyingGlassIcon aria-hidden className="shrink-0 text-ink-3" />
              <Base.Input aria-label={tr('Search {label}', { label: label.toLowerCase() })} placeholder={tr('Search')} className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-3" />
            </div>
            <Base.Empty><p className="p-3.5 text-ink-2 empty:hidden">{tr('Nothing matches. Try fewer letters.')}</p></Base.Empty>
            <Base.List className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 empty:hidden">
              {(o: Inside) => (
                <Base.Item key={o.value} value={o} className="flex min-h-9 cursor-default items-center gap-2.5 rounded-lg px-2.5 outline-none data-highlighted:bg-fill">
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  <span className="text-ink-2 tabular-nums">{o.note}</span>
                  <Base.ItemIndicator><CheckIcon weight="bold" aria-hidden /></Base.ItemIndicator>
                </Base.Item>
              )}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  )
}
