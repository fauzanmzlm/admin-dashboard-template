import { useState } from 'react'
import { type Money, MoneyField, readMoney } from '@/ui/money-field'
import { search } from '../keys'
import { flag, type Page, pick, text } from '../types'

function Try({ label, size, disabled }: { label: string; size: 'small' | 'medium' | 'large'; disabled: boolean }) {
  const [money, setMoney] = useState<Money>({ currency: 'MYR', amount: '1,240.50' })
  return <MoneyField className="w-full max-w-xs" {...{ label, size, disabled }} value={money} onChange={setMoney} />
}

export const page: Page = {
  when: 'Use it when people can pay or be paid in more than one currency. If there is only one, use a formatted field with the sign in front.',
  bench: {
    controls: [text('label', 'Label', 'Price'), pick('size', 'Size', ['small', 'medium', 'large'], 'medium'), flag('disabled', 'Disabled')],
    show: (v) => <Try label={String(v.label)} size={v.size as 'medium'} disabled={!!v.disabled} />,
    code: (v) => `const [money, setMoney] = useState<Money>({ currency: 'MYR', amount: '' })\n\n<MoneyField\n  label="${v.label}"${v.size === 'medium' ? '' : `\n  size="${v.size}"`}${v.disabled ? '\n  disabled' : ''}\n  value={money}\n  onChange={setMoney}\n/>`,
  },
  examples: [
    { show: 'Refund', title: 'With a limit', note: 'Say what the most is before people go over it.' },
    { show: 'Yen', title: 'Currencies without cents', note: 'Yen have none, so the field takes whole numbers only.' },
  ],
  states: [
    { name: 'Normal', show: <MoneyField label="Price" value={{ currency: 'MYR', amount: '1,240.50' }} onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <MoneyField label="Price" value={{ currency: 'MYR', amount: '1,240.50' }} onChange={() => {}} /> },
    { name: 'Error', show: <MoneyField label="Price" error="Enter a price" value={{ currency: 'MYR', amount: '' }} onChange={() => {}} /> },
    { name: 'Disabled', show: <MoneyField label="Price" disabled value={{ currency: 'MYR', amount: '1,240.50' }} onChange={() => {}} /> },
  ],
  keys: search,
  options: [
    ['value, onChange', 'The currency and the amount as people see it.'],
    ['currencies', 'Which ones to offer, by code.', 'seven common ones'],
    ['readMoney(value)', 'The amount as a number, or nothing when it is empty.'],
    ['label, hint, error, size, mark, good', 'The same as on a text field.'],
  ],
}

export function Refund() {
  const [money, setMoney] = useState<Money>({ currency: 'MYR', amount: '600' })
  const amount = readMoney(money) ?? 0
  return <MoneyField className="w-full max-w-xs" label="Give back" currencies={['MYR']} hint="Up to RM571" error={amount > 571 ? 'They paid RM571, so that is the most' : undefined} value={money} onChange={setMoney} />
}

export function Yen() {
  const [money, setMoney] = useState<Money>({ currency: 'JPY', amount: '186,000' })
  return <MoneyField className="w-full max-w-xs" label="Quote" value={money} onChange={setMoney} />
}
