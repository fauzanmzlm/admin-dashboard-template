import type { ComponentProps } from 'react'
import { longDate, todayIso } from '@/lib/dates'
import { tr } from '@/lib/i18n'
import { birthdayOf, mykad } from '@/lib/malaysia'
import { MaskedField } from './field'

type Props = Omit<ComponentProps<typeof MaskedField>, 'tidy' | 'onChange' | 'value' | 'label'> & {
  label?: string
  value: string
  /** The number with its dashes, and the birthday in it once the number is whole. */
  onChange: (number: string, birthday?: string) => void
  today?: string
}

/** A Malaysian identity card number. It shows the birthday it holds, so people notice a wrong digit. */
export function MyKadField({ label = tr('MyKad number'), value, onChange, today = todayIso(), hint, error, ...rest }: Props) {
  const whole = value.replace(/\D/g, '').length === 12
  const birthday = birthdayOf(value, today)
  return (
    <MaskedField
      label={label} inputMode="numeric" autoComplete="off" placeholder="900214-08-5432" {...rest}
      tidy={mykad} value={value} onChange={(next) => onChange(next, birthdayOf(next, today))}
      hint={birthday ? tr('Born on {day}', { day: longDate(birthday) }) : (hint ?? tr('12 digits, from the front of the card'))}
      error={error ?? (whole && !birthday ? tr('Check the number, a digit looks wrong') : undefined)}
    />
  )
}
