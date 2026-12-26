import { useState } from 'react'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { TextArea } from '@/ui/field'
import { toast } from '@/ui/toast'
import { typing } from '../keys'
import { flag, type Page, text } from '../types'

function Note({ label, hint, error, disabled }: { label: string; hint: string; error: string; disabled: boolean }) {
  const [note, setNote] = useState('')
  return <TextArea className="w-full max-w-sm" label={label} hint={hint} error={error || undefined} disabled={disabled} value={note} onChange={setNote} />
}

export const page: Page = {
  when: 'Use it when the answer runs past one line. It grows as people type, so start it about as tall as a normal answer.',
  bench: {
    controls: [text('label', 'Label', 'Note for the driver'), text('hint', 'Hint', 'Gate codes, stairs or a good time to call'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <Note label={String(v.label)} hint={String(v.hint)} error={String(v.error)} disabled={!!v.disabled} />,
    code: (v) => `<TextArea\n  label="${v.label}"\n  hint="${v.hint}"${v.error ? `\n  error="${v.error}"` : ''}${v.disabled ? '\n  disabled' : ''}\n  value={note}\n  onChange={setNote}\n/>`,
  },
  examples: [
    { show: 'Limit', title: 'With a limit', note: 'People can go over and then trim. Cutting them off mid-word loses what they wrote.' },
    { show: 'Comment', title: 'A comment box' },
  ],
  states: [
    { name: 'Normal', show: <TextArea label="Note" rows={2} value="Ring twice" onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <TextArea label="Note" rows={2} value="Ring twice" onChange={() => {}} /> },
    { name: 'Error', show: <TextArea label="Note" rows={2} value="" error="Write a few words" onChange={() => {}} /> },
    { name: 'Disabled', show: <TextArea disabled label="Note" rows={2} value="Ring twice" onChange={() => {}} /> },
  ],
  keys: [...typing, [['Enter'], 'Starts a new line']],
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['rows', 'How many lines tall it starts.', '3'],
    ['limit', 'The most characters allowed, with a count.', 'no limit'],
    ['hint, error', 'The same as on a text field.'],
  ],
}

export function Limit() {
  const [words, setWords] = useState('Two quarter circles, one large and one small. Turn them to make waves, fans or full moons.')
  return <TextArea className="w-full max-w-sm" label="Product description" limit={120} value={words} onChange={setWords} />
}

export function Comment() {
  const [words, setWords] = useState('')
  return (
    <form
      className="flex w-full max-w-md gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        toast('Comment added')
        setWords('')
      }}
    >
      <Avatar name="Aisyah Rahman" decorative />
      <div className="grid flex-1 gap-2">
        <TextArea hideLabel label="Comment" placeholder="Write a comment" rows={2} value={words} onChange={setWords} />
        <Button type="submit" className="justify-self-end" disabled={!words.trim()}>Comment</Button>
      </div>
    </form>
  )
}
