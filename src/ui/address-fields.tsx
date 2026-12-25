import { useState } from 'react'
import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { cx } from '@/lib/cx'
import { countries as facts, type Country } from '@/countries'
import { tr } from '@/lib/i18n'
import { postcode as malaysian, stateOf } from '@/lib/malaysia'
import { TextField } from './field'
import { Select } from './select'
import { type Found, type Pick2, Select2 } from './select2'

export type Address = { street: string; postcode: string; city: string; country: string; /** Only for countries with a list of states. */ state?: string }
export type Place = Address & { id: string }
type Props = {
  value: Address
  onChange: (value: Address) => void
  /** Asks your address service. Without it, people type the whole address. */
  find?: (words: string, signal: AbortSignal) => Promise<Place[]>
  countries: { value: string; label: string }[]
  errors?: Partial<Record<keyof Address, string>>
  className?: string
}

/** Find an address, or type it. Every part stays open to change, because no service knows them all. */
export function AddressFields({ value, onChange, find, countries, errors = {}, className }: Props) {
  const [places, setPlaces] = useState<Place[]>([])
  const [picked, setPicked] = useState<Pick2>()
  const load = async (words: string, _: number, signal: AbortSignal): Promise<Found> => {
    const found = (await find?.(words, signal)) ?? []
    setPlaces(found)
    return { options: found.map((p) => ({ value: p.id, label: p.street, note: `${p.postcode} ${p.city}` })) }
  }
  const states = (facts as Record<string, Country | undefined>)[value.country]?.states
  const set = (part: Partial<Address>) => onChange({ ...value, ...part })
  return (
    <div className={cx('grid gap-4 sm:grid-cols-6', className)}>
      {find && (
        <Select2
          className="sm:col-span-6"
          label={tr('Find your address')}
          hint={tr('Or type it below')}
          placeholder={tr('Street and number')}
          none={tr('We can\'t find it. Type it below.')}
          least={3}
          load={load}
          value={picked && { ...picked, art: <MagnifyingGlassIcon aria-hidden className="text-ink-3" /> }}
          onChange={(o) => {
            setPicked(o)
            const place = places.find((p) => p.id === o?.value)
            if (place) onChange({ street: place.street, postcode: place.postcode, city: place.city, country: place.country, state: place.country === 'MY' ? stateOf(place.postcode) : undefined })
          }}
        />
      )}
      <TextField className="sm:col-span-6" label={tr('Street and number')} autoComplete="street-address" value={value.street} error={errors.street} onValueChange={(street) => set({ street })} />
      <TextField className="sm:col-span-2" label={tr('Postcode')} autoComplete="postal-code" value={value.postcode} error={errors.postcode} {...(value.country === 'MY' && { inputMode: 'numeric' })} onValueChange={(typed) => {
        if (value.country !== 'MY') return set({ postcode: typed })
        const postcode = malaysian(typed)
        set({ postcode, state: stateOf(postcode) ?? value.state })
      }} />
      <TextField className="sm:col-span-4" label={tr('City')} autoComplete="address-level2" value={value.city} error={errors.city} onValueChange={(city) => set({ city })} />
      {states && <Select className="sm:col-span-3" label={tr('State')} value={value.state} error={errors.state} onChange={(state) => set({ state })} options={states.map((s) => ({ value: s.id, label: s.name }))} />}
      <Select className="sm:col-span-3" label={tr('Country')} value={value.country || undefined} error={errors.country} onChange={(country) => set({ country })} options={countries} />
    </div>
  )
}
