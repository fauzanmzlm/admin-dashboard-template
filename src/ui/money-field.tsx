import type { ComponentProps } from 'react'
import { locale, tr } from '@/lib/i18n'
import { amount } from '@/lib/masks'
import { type FieldLook, MaskedField } from './field'
import { type Inside, PickInside } from './pick-inside'

/** `amount` is what people see, such as 1,240.50. Read it as a number with readMoney. */
export type Money = { currency: string; amount: string }
type Props = FieldLook & Pick<ComponentProps<typeof MaskedField>, 'label' | 'hint' | 'error' | 'disabled' | 'hideLabel' | 'className' | 'onBlur'> & {
  value: Money
  onChange: (value: Money) => void
  /** Which currencies to offer. */
  currencies?: string[]
}

const names = new Intl.DisplayNames(locale, { type: 'currency' })
const sign = (code: string) => new Intl.NumberFormat(locale, { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? code
/** Yen have no cents, and Kuwaiti dinars have three places. */
const places = (code: string) => new Intl.NumberFormat(locale, { style: 'currency', currency: code }).resolvedOptions().maximumFractionDigits ?? 2

export const readMoney = (value: Money) => (value.amount ? Number(value.amount.replaceAll(',', '')) : undefined)

export function MoneyField({ value, onChange, currencies = ['EUR', 'GBP', 'USD', 'CHF', 'SEK', 'JPY', 'MYR'], ...rest }: Props) {
  const options: Inside[] = currencies.map((c) => ({ value: c, label: names.of(c) ?? c, short: sign(c) === c ? c : `${c} ${sign(c)}`, note: c }))
  return (
    <MaskedField
      {...rest}
      inputMode="decimal"
      autoComplete="off"
      dir="ltr"
      placeholder={places(value.currency) ? `0.${'0'.repeat(places(value.currency))}` : '0'}
      tidy={(typed) => amount(typed, places(value.currency))}
      value={value.amount}
      onChange={(text) => onChange({ ...value, amount: text })}
      before={<PickInside label={tr('Currency for {label}', { label: rest.label })} options={options} value={value.currency} disabled={rest.disabled} onChange={(currency) => onChange({ currency, amount: amount(value.amount, places(currency)) })} />}
    />
  )
}
