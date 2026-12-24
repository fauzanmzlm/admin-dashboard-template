import { useState } from 'react'
import { Button } from '@/ui/button'
import { CodeField } from '@/ui/code-field'
import { flag, type Page, pick, text } from '../types'

function Code({ label, length, error, disabled }: { label: string; length: number; error: string; disabled: boolean }) {
  const [code, setCode] = useState('')
  return <CodeField key={length} label={label} length={length} error={error || undefined} disabled={disabled} value={code} onChange={setCode} />
}

export const page: Page = {
  when: 'Use it for a short code sent by text message, email or an app. People can paste the whole code, and phones offer to fill it in.',
  bench: {
    controls: [text('label', 'Label', 'Code from your phone'), pick('length', 'Digits', ['4', '6'], '6'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <Code label={String(v.label)} length={Number(v.length)} error={String(v.error)} disabled={!!v.disabled} />,
    code: (v) => `<CodeField\n  label="${v.label}"${v.length === '6' ? '' : `\n  length={${v.length}}`}${v.error ? `\n  error="${v.error}"` : ''}${v.disabled ? '\n  disabled' : ''}\n  value={code}\n  onChange={setCode}\n/>`,
  },
  examples: [{ show: 'Checked', title: 'Checked when it is full', note: 'There is no button to press. Try 123456, or a wrong code to see the error.' }],
  options: [
    ['label', 'Always needed, even when hidden.'],
    ['length', 'How many digits.', '6'],
    ['onDone', 'Runs with the code once the last box is filled.'],
    ['hint, error', 'The same as on a text field.'],
  ],
}

export function Checked() {
  const [code, setCode] = useState('')
  const [state, setState] = useState<'typing' | 'checking' | 'wrong' | 'right'>('typing')
  // Ask your own server here. The demo only knows 123456.
  const check = (full: string) => {
    setState('checking')
    setTimeout(() => setState(full === '123456' ? 'right' : 'wrong'), 700)
  }
  return (
    <div className="grid gap-4">
      <CodeField
        label="Code from your phone"
        hint={state === 'checking' ? 'Checking…' : state === 'right' ? 'That is right. You are signed in.' : 'We sent it to the number ending in 78'}
        error={state === 'wrong' ? "That code doesn't match. Check the latest message." : undefined}
        disabled={state === 'checking' || state === 'right'}
        value={code}
        onChange={(next) => {
          setCode(next)
          setState('typing')
        }}
        onDone={check}
      />
      <Button
        look="secondary"
        className="justify-self-start"
        onClick={() => {
          setCode('')
          setState('typing')
        }}
      >
        Start again
      </Button>
    </div>
  )
}
