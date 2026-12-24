import { CopyField } from '@/ui/copy-field'
import { flag, type Page, pick, text } from '../types'

export const page: Page = {
  when: 'Use it for links, keys and bank details that people take somewhere else. Show a new secret key only once, and say so.',
  bench: {
    controls: [text('label', 'Label', 'Link to this quote'), text('value', 'Value', 'https://metadata.example/q/2041'), pick('size', 'Size', ['small', 'medium', 'large'], 'medium'), flag('secret', 'Secret')],
    show: (v) => <CopyField key={String(v.secret)} className="w-full max-w-sm" label={String(v.label)} value={String(v.value)} size={v.size as 'medium'} secret={!!v.secret} />,
    code: (v) => `<CopyField label="${v.label}" value="${v.value}"${v.size === 'medium' ? '' : ` size="${v.size}"`}${v.secret ? ' secret' : ''} />`,
  },
  examples: [
    { show: 'Secret', title: 'A secret key', note: 'Hidden until someone asks. It can be copied without showing it.' },
    { show: 'Bank', title: 'Details to pay with' },
  ],
  states: [
    { name: 'Normal', show: <CopyField label="Link" value="metadata.example/q/2041" /> },
    { name: 'Focused', like: 'focused', show: <CopyField label="Link" value="metadata.example/q/2041" /> },
    { name: 'Secret', show: <CopyField secret label="Key" value="demo" /> },
    { name: 'Large', show: <CopyField size="large" label="Link" value="metadata.example/q/2041" /> },
  ],
  keys: [[['Tab'], 'Moves to the field and selects it all'], [['Enter', 'Space'], 'Copies it, on the copy button']],
  options: [
    ['value', 'What gets copied.'],
    ['secret', 'Hides it until someone asks to see it.', 'it shows'],
    ['label, hint, size', 'The same as on a text field.'],
  ],
}

export function Secret() {
  return <CopyField className="w-full max-w-sm" secret label="Key for the web shop" hint="Copy it now. We can't show it again." value="demo-key-not-a-real-one-4f7k92qd" />
}

export function Bank() {
  return (
    <div className="grid w-full max-w-sm gap-4">
      <CopyField label="Pay to" value="PT50 0002 0123 1234 5678 9015 4" />
      <CopyField label="Mention" value="2026-0912" />
    </div>
  )
}
