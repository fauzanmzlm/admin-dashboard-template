import { PlusIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/ui/button'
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
  examples: [
    { show: 'Emails', title: 'Checked as they are added', note: 'Paste a whole list at once. Anything that is wrong stays in the box to fix.' },
    { show: 'Suggested', title: 'With suggestions', note: 'Ready words save typing, and keep the spelling the same.' },
    { show: 'AtLeast', title: 'At least two' },
  ],
  states: [
    { name: 'Normal', show: <TagField label="Good for" value={['Kitchen']} onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <TagField label="Good for" value={['Kitchen']} onChange={() => {}} /> },
    { name: 'Error', show: <TagField error="Add at least two" label="Good for" value={['Kitchen']} onChange={() => {}} /> },
    { name: 'Disabled', show: <TagField disabled label="Good for" value={['Kitchen']} onChange={() => {}} /> },
  ],
  keys: [[['Enter', ','], 'Adds what you typed'], [['Backspace'], 'Takes the last one away, when the box is empty'], [['←', '→'], 'Moves between the tags'], [['Delete'], 'Takes the chosen tag away']],
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['value, onChange', 'The list of tags.'],
    ['check', 'Gets each new tag, and returns what is wrong with it.', 'everything is allowed'],
    ['max', 'The most tags allowed.', '20'],
    ['hint', 'Help shown under the field.'],
  ],
}

export function Emails() {
  const [emails, setEmails] = useState(['farah@metadata.example'])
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

export function Suggested() {
  const [rooms, setRooms] = useState(['Kitchen'])
  const ideas = ['Kitchen', 'Bathroom', 'Hallway', 'Terrace', 'Shop floor'].filter((r) => !rooms.includes(r))
  return (
    <div className="grid w-full max-w-sm gap-3">
      <TagField label="Good for" placeholder="Type a room" value={rooms} onChange={setRooms} />
      <div role="group" aria-label="Suggestions" className="flex flex-wrap gap-2">
        {ideas.map((r) => <Button key={r} look="secondary" size="small" onClick={() => setRooms([...rooms, r])}><PlusIcon aria-hidden />{r}</Button>)}
      </div>
    </div>
  )
}

export function AtLeast() {
  const [words, setWords] = useState(['Handmade'])
  return <TagField className="w-full max-w-sm" label="Words that describe it" placeholder="Type a word" error={words.length < 2 ? 'Add at least two, so people can find it' : undefined} value={words} onChange={setWords} />
}
