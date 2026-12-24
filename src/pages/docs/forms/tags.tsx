import { useState } from 'react'
import { TagField } from '@/ui/tag-field'
import { flag, type Page, text } from '../types'

function Rooms({ label, hint, disabled }: { label: string; hint: string; disabled: boolean }) {
  const [rooms, setRooms] = useState(['Kitchen', 'Bathroom'])
  return <TagField className="w-full max-w-sm" label={label} hint={hint} disabled={disabled} placeholder="Type a room" value={rooms} onChange={setRooms} />
}

export const page: Page = {
  when: 'Use it when people make up their own words. If the words come from a set list, use a search select, so everyone spells them the same way.',
  bench: {
    controls: [text('label', 'Label', 'Good for'), text('hint', 'Hint', 'Press Enter or type a comma after each one'), flag('disabled', 'Disabled')],
    show: (v) => <Rooms label={String(v.label)} hint={String(v.hint)} disabled={!!v.disabled} />,
    code: (v) => `<TagField\n  label="${v.label}"\n  hint="${v.hint}"${v.disabled ? '\n  disabled' : ''}\n  placeholder="Type a room"\n  value={rooms}\n  onChange={setRooms}\n/>`,
  },
  examples: [{ show: 'Emails', title: 'Checked as they are added', note: 'Paste a whole list at once. Anything that is wrong stays in the box to fix.' }],
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['value, onChange', 'The list of tags.'],
    ['check', 'Gets each new tag, and returns what is wrong with it.', 'everything is allowed'],
    ['max', 'The most tags allowed.', '20'],
    ['hint', 'Help shown under the field.'],
  ],
}

export function Emails() {
  const [emails, setEmails] = useState(['marta@azulo.example'])
  return (
    <TagField
      className="w-full max-w-md"
      label="Invite people"
      hint="Up to five email addresses"
      placeholder="Type an email address"
      max={5}
      check={(tag) => (/^\S+@\S+\.\S+$/.test(tag) ? undefined : `${tag} is not an email address`)}
      value={emails}
      onChange={setEmails}
    />
  )
}
