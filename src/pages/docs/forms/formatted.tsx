import { CurrencyEurIcon, PhoneIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { amount, iban, phone } from '@/lib/masks'
import { MaskedField } from '@/ui/field'
import { typing } from '../keys'
import { type Page, pick } from '../types'

const kinds = {
  phone: { label: 'Phone', tidy: phone, start: '+351 912 345 678' },
  amount: { label: 'Price', tidy: amount, start: '12,450.50' },
  iban: { label: 'IBAN', tidy: iban, start: 'PT50 0002 0123 1234 5678 9015 4' },
}
type Kind = keyof typeof kinds

function Field({ kind }: { kind: Kind }) {
  const { label, tidy, start } = kinds[kind]
  const [value, setValue] = useState(start)
  return <MaskedField className="w-full max-w-xs" label={label} tidy={tidy} value={value} onChange={setValue} />
}

export const page: Page = {
  when: 'Use it for long numbers that people check in groups. Let them type or paste with any spacing, and tidy it for them. Do not use it for names or addresses.',
  bench: {
    controls: [pick('kind', 'Kind', ['phone', 'amount', 'iban'])],
    show: (v) => <Field key={String(v.kind)} kind={v.kind as Kind} />,
    code: (v) => `import { ${v.kind} } from '@/lib/masks'\n\n<MaskedField label="${kinds[v.kind as Kind].label}" tidy={${v.kind}} value={value} onChange={setValue} />`,
  },
  examples: [
    { show: 'Together', title: 'Three common kinds', note: 'Fix a digit in the middle and the cursor stays where you left it.' },
    { show: 'YourOwn', title: 'Write your own', note: 'A format is one small function that takes what was typed and returns it tidied.' },
    { show: 'Checked', title: 'Checked too', note: 'The last check knows whether an IBAN can be real, not only how long it is.' },
  ],
  states: [
    { name: 'Normal', show: <MaskedField label="IBAN" tidy={iban} value="PT50 0002 0123" onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <MaskedField label="IBAN" tidy={iban} value="PT50 0002 0123" onChange={() => {}} /> },
    { name: 'Error', show: <MaskedField label="IBAN" tidy={iban} value="PT50 00" error="This is too short" onChange={() => {}} /> },
    { name: 'Disabled', show: <MaskedField disabled label="IBAN" tidy={iban} value="PT50 0002 0123" onChange={() => {}} /> },
  ],
  keys: typing,
  options: [
    ['tidy', 'Takes what was typed and returns it tidied. phone, amount and iban come ready made in src/lib/masks.ts.'],
    ['value, onChange', 'The tidied text. Take the spaces out before you save it.'],
    ['label, hint, error, before, after', 'The same as on a text field.'],
  ],
}

export function Together() {
  const [tel, setTel] = useState('')
  const [price, setPrice] = useState('')
  const [bank, setBank] = useState('')
  return (
    <div className="grid w-full max-w-xs gap-4">
      <MaskedField label="Phone" type="tel" placeholder="+351 912 345 678" before={<PhoneIcon aria-hidden />} tidy={phone} value={tel} onChange={setTel} />
      <MaskedField label="Budget" inputMode="decimal" placeholder="0.00" before={<CurrencyEurIcon aria-hidden />} tidy={amount} value={price} onChange={setPrice} />
      <MaskedField label="IBAN" placeholder="PT50 0002 0123" hint="Spaces are added for you" tidy={iban} value={bank} onChange={setBank} />
    </div>
  )
}

export function YourOwn() {
  const [ref, setRef] = useState('AZ-482')
  const reference = (typed: string) => {
    const d = typed.replace(/\D/g, '').slice(0, 5)
    return d && `AZ-${d}`
  }
  return <MaskedField className="w-full max-w-xs" label="Order reference" hint="AZ and five digits" tidy={reference} value={ref} onChange={setRef} />
}

/** The sum every IBAN carries. It catches most typing mistakes. */
function realIban(text: string) {
  const plain = text.replace(/\s/g, '')
  if (!/^[A-Z]{2}\d{2}[A-Z\d]{11,30}$/.test(plain)) return false
  const digits = [...(plain.slice(4) + plain.slice(0, 4))].map((c) => Number.parseInt(c, 36)).join('')
  return [...digits].reduce((rest, d) => (rest * 10 + Number(d)) % 97, 0) === 1
}

export function Checked() {
  const [bank, setBank] = useState('PT50 0002 0123 1234 5678 9015 4')
  const real = realIban(bank)
  return <MaskedField className="w-full max-w-xs" label="IBAN to pay out to" tidy={iban} value={bank} onChange={setBank} good={real ? 'This can be a real account' : undefined} error={!real && bank.length > 20 ? 'A letter or digit looks wrong' : undefined} />
}
