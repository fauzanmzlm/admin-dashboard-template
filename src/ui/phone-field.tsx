import { AsYouType, type CountryCode, getCountries, getCountryCallingCode, parsePhoneNumberFromString } from 'libphonenumber-js/min'
import type { ComponentProps } from 'react'
import { locale, tr } from '@/lib/i18n'
import { type FieldLook, MaskedField } from './field'
import { type Inside, PickInside } from './pick-inside'

export type Phone = { country: CountryCode; number: string }
type Props = FieldLook & Pick<ComponentProps<typeof MaskedField>, 'label' | 'hint' | 'error' | 'disabled' | 'hideLabel' | 'className' | 'onBlur'> & {
  value: Phone
  onChange: (value: Phone) => void
}

const names = new Intl.DisplayNames(locale, { type: 'region' })
const countries: Inside[] = getCountries()
  .map((c) => ({ value: c, label: names.of(c) ?? c, short: `${c} +${getCountryCallingCode(c)}`, note: `+${getCountryCallingCode(c)}` }))
  // Malaysia first, then by name.
  .sort((a, b) => Number(b.value === 'MY') - Number(a.value === 'MY') || a.label.localeCompare(b.label))

/** The number to store and to call, such as +60123456789. Nothing when it can't be a real number. */
export function readPhone({ country, number }: Phone) {
  const found = parsePhoneNumberFromString(number, country)
  return found?.isValid() ? found.number : undefined
}

/** Spaces the number the way its country writes it. A pasted number with a + changes the country too. */
export function PhoneField({ value, onChange, ...rest }: Props) {
  const tidy = (typed: string) => {
    const kept = typed.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '').slice(0, 17)
    return new AsYouType(value.country).input(kept)
  }
  const change = (number: string) => {
    const found = number.startsWith('+') ? parsePhoneNumberFromString(number) : undefined
    onChange(found?.country && found.isValid() ? { country: found.country, number: found.formatNational() } : { ...value, number })
  }
  return (
    <MaskedField
      {...rest}
      type="tel"
      autoComplete="tel"
      dir="ltr"
      tidy={tidy}
      value={value.number}
      onChange={change}
      before={<PickInside label={tr('Country for {label}', { label: rest.label })} options={countries} value={value.country} disabled={rest.disabled} onChange={(c) => onChange({ country: c as CountryCode, number: new AsYouType(c as CountryCode).input(value.number.replace(/\D/g, '')) })} />}
    />
  )
}
