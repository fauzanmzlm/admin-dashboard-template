import { useState } from 'react'
import { type Phone, PhoneField, readPhone } from '@/ui/phone-field'
import { search } from '../keys'
import { flag, type Page, pick, text } from '../types'

function Try({ label, hint, size, disabled }: { label: string; hint: string; size: 'small' | 'medium' | 'large'; disabled: boolean }) {
  const [phone, setPhone] = useState<Phone>({ country: 'MY', number: '012-345 6789' })
  return <PhoneField className="w-full max-w-xs" {...{ label, hint, size, disabled }} value={phone} onChange={setPhone} />
}

export const page: Page = {
  when: 'Use it when you will really call or text. Say why you ask, and leave it optional if you can. For a number people only read, use plain text.',
  bench: {
    controls: [text('label', 'Label', 'Mobile'), text('hint', 'Hint', 'Only for the driver, on the day'), pick('size', 'Size', ['small', 'medium', 'large'], 'medium'), flag('disabled', 'Disabled')],
    show: (v) => <Try label={String(v.label)} hint={String(v.hint)} size={v.size as 'medium'} disabled={!!v.disabled} />,
    code: (v) => `const [phone, setPhone] = useState<Phone>({ country: 'MY', number: '' })\n\n<PhoneField\n  label="${v.label}"\n  hint="${v.hint}"${v.size === 'medium' ? '' : `\n  size="${v.size}"`}${v.disabled ? '\n  disabled' : ''}\n  value={phone}\n  onChange={setPhone}\n/>`,
  },
  examples: [
    { show: 'Checked', title: 'Checked when you leave it', note: 'Every country has its own lengths, and the check knows them.' },
    { show: 'Pasted', title: 'Paste a whole number', note: 'Paste +65 6123 4567 or +44 20 7946 0958. The country changes by itself.' },
  ],
  states: [
    { name: 'Normal', show: <PhoneField label="Mobile" value={{ country: 'MY', number: '012-345 6789' }} onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <PhoneField label="Mobile" value={{ country: 'MY', number: '012-345 6789' }} onChange={() => {}} /> },
    { name: 'Error', show: <PhoneField label="Mobile" error="This number is too short" value={{ country: 'MY', number: '012-34' }} onChange={() => {}} /> },
    { name: 'Disabled', show: <PhoneField label="Mobile" disabled value={{ country: 'MY', number: '012-345 6789' }} onChange={() => {}} /> },
  ],
  keys: search,
  options: [
    ['value, onChange', 'The country and the number as people see it.'],
    ['readPhone(value)', 'The number to store, such as +60123456789, or nothing when it is not a real one.'],
    ['label, hint, error, size, mark, good', 'The same as on a text field.'],
  ],
}

export function Checked() {
  const [phone, setPhone] = useState<Phone>({ country: 'MY', number: '012-345' })
  const [left, setLeft] = useState(true)
  const real = readPhone(phone)
  return (
    <PhoneField
      className="w-full max-w-xs"
      label="Mobile"
      value={phone}
      onChange={(next) => {
        setPhone(next)
        setLeft(false)
      }}
      onBlur={() => setLeft(true)}
      error={left && phone.number && !real ? 'Check this number. It is not complete.' : undefined}
      good={real ? `We will text ${real}` : undefined}
    />
  )
}

export function Pasted() {
  const [phone, setPhone] = useState<Phone>({ country: 'MY', number: '' })
  return <PhoneField className="w-full max-w-xs" label="Phone" mark="optional" value={phone} onChange={setPhone} hint={readPhone(phone) ? `Stored as ${readPhone(phone)}` : 'Paste a number with its +'} />
}
