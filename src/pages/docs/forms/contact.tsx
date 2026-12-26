import { CheckCircleIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { goToFirstProblem } from '@/lib/first-problem'
import { Button } from '@/ui/button'
import { MaskedField, TextArea, TextField } from '@/ui/field'
import { Select } from '@/ui/select'
import type { Page } from '../types'

export const page: Page = {
  when: 'Ask what it is about, so it reaches the right person. Say how soon you answer. Always offer an email address or a phone number as well.',
  examples: [{ show: 'Contact', title: 'Write to us', note: 'Choose “An order” to be asked for its number.', wide: true }],
}

const topics = [
  { value: 'order', label: 'An order', hint: 'Farah answers within a day' },
  { value: 'fitting', label: 'Laying tiles', hint: 'Hafiz answers within two days' },
  { value: 'other', label: 'Something else', hint: 'We answer within three days' },
]

export function Contact() {
  const form = useRef<HTMLFormElement>(null)
  const [about, setAbout] = useState<string>()
  const [order, setOrder] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [state, setState] = useState<'writing' | 'tried' | 'sending' | 'sent'>('writing')
  const missing = {
    about: about ? undefined : 'Choose what it is about',
    email: /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter an email address, so we can answer',
    message: message.trim() ? undefined : 'Write a few words',
  }
  const tried = state === 'tried'

  if (state === 'sent')
    return (
      <div role="status" className="mx-auto grid min-h-80 max-w-md content-center justify-items-start gap-3">
        <CheckCircleIcon aria-hidden weight="fill" size={28} className="text-good" />
        <h3 className="text-xl font-[540] tracking-tight">We got your message</h3>
        <p className="text-ink-2">{topics.find((t) => t.value === about)?.hint}, to {email}.</p>
        <Button look="secondary" className="mt-2" onClick={() => { setMessage(''); setOrder(''); setAbout(undefined); setState('writing') }}>Write another</Button>
      </div>
    )

  return (
    <form
      ref={form}
      noValidate
      className="mx-auto grid max-w-md gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (Object.values(missing).some(Boolean)) {
          setState('tried')
          return goToFirstProblem(form.current)
        }
        setState('sending')
        setTimeout(() => setState('sent'), 800)
      }}
    >
      <Select label="What is it about?" value={about} onChange={setAbout} options={topics} hint={topics.find((t) => t.value === about)?.hint} error={tried ? missing.about : undefined} />
      {about === 'order' && <MaskedField className="max-w-52" label="Order number" mark="optional" hint="Five digits, on your receipt" inputMode="numeric" autoComplete="off" tidy={(s) => s.replace(/\D/g, '').slice(0, 5)} value={order} onChange={setOrder} />}
      <TextField label="Your email" type="email" autoComplete="email" value={email} onValueChange={setEmail} error={tried ? missing.email : undefined} />
      <TextArea label="Message" rows={5} value={message} onChange={setMessage} error={tried ? missing.message : undefined} />
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" busy={state === 'sending'}>Send message</Button>
        <p className="text-ink-2">or email hello@metadata.example</p>
      </div>
    </form>
  )
}
