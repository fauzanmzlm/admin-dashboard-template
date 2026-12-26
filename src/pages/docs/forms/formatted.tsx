import { PhoneIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { today } from '@/demo/data'
import { longDate } from '@/lib/dates'
import { birthdayOf, mykad } from '@/lib/malaysia'
import { account, amount, phone } from '@/lib/masks'
import { MaskedField } from '@/ui/field'
import { typing } from '../keys'
import { type Page, pick } from '../types'

const kinds = {
  phone: { label: 'Phone', tidy: phone, start: '+60 12-345 6789' },
  amount: { label: 'Price', tidy: amount, start: '12,450.50' },
  account: { label: 'Bank account', tidy: account, start: '5123 4567 8901' },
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
    controls: [pick('kind', 'Kind', ['phone', 'amount', 'account'])],
    show: (v) => <Field key={String(v.kind)} kind={v.kind as Kind} />,
    code: (v) => `import { ${v.kind} } from '@/lib/masks'\n\n<MaskedField label="${kinds[v.kind as Kind].label}" tidy={${v.kind}} value={value} onChange={setValue} />`,
  },
  examples: [
    { show: 'Together', title: 'Three common kinds', note: 'Fix a digit in the middle and the cursor stays where you left it.' },
    { show: 'YourOwn', title: 'Write your own', note: 'A format is one small function that takes what was typed and returns it tidied.' },
    { show: 'Checked', title: 'Checked too', note: 'A MyKad number starts with a birthday, so the check knows whether it can be real.' },
  ],
  states: [
    { name: 'Normal', show: <MaskedField label="Bank account" tidy={account} value="5123 4567 8901" onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <MaskedField label="Bank account" tidy={account} value="5123 4567 8901" onChange={() => {}} /> },
    { name: 'Error', show: <MaskedField label="Bank account" tidy={account} value="5123" error="This is too short" onChange={() => {}} /> },
    { name: 'Disabled', show: <MaskedField disabled label="Bank account" tidy={account} value="5123 4567 8901" onChange={() => {}} /> },
  ],
  keys: typing,
  options: [
    ['tidy', 'Takes what was typed and returns it tidied. phone, amount and account come ready made in src/lib/masks.ts.'],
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
      <MaskedField label="Phone" type="tel" placeholder="+60 12-345 6789" before={<PhoneIcon aria-hidden />} tidy={phone} value={tel} onChange={setTel} />
      <MaskedField label="Budget" inputMode="decimal" placeholder="0.00" before="RM" tidy={amount} value={price} onChange={setPrice} />
      <MaskedField label="Bank account" placeholder="5123 4567 8901" hint="Spaces are added for you" tidy={account} value={bank} onChange={setBank} />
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

export function Checked() {
  const [id, setId] = useState('900214-08-5432')
  const born = birthdayOf(id, today)
  return <MaskedField className="w-full max-w-xs" label="MyKad number" inputMode="numeric" tidy={mykad} value={id} onChange={setId} good={born ? `Born on ${longDate(born)}` : undefined} error={!born && id.length === 14 ? 'A digit looks wrong' : undefined} />
}
