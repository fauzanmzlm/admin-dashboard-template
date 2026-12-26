import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircleIcon, CircleIcon, CircleNotchIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { cx } from '@/lib/cx'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { TextField } from '@/ui/field'
import { RadioPick } from '@/ui/radio'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Check a field when someone leaves it, not while they are still typing. Say how to fix the answer, not only that it is wrong. Always check again on your server.',
  examples: [
    { show: 'WholeForm', title: 'A whole form', note: 'Press the button with empty fields. The list at the top takes people to each problem.' },
    { show: 'Password', title: 'Rules that tick off', note: 'Show the rules from the start, so nobody has to fail first.' },
    { show: 'Taken', title: 'Checked with the server', note: 'Try “metadata”, which is taken.' },
  ],
}

const schema = z.object({
  name: z.string().trim().min(1, 'Enter your name'),
  email: z.email('Enter an email address, such as aisyah@metadata.example'),
  area: z.string().regex(/^[1-9]\d*$/, 'Enter the size in whole square metres'),
  room: z.enum(['indoor', 'outdoor'], 'Choose where the tiles will go'),
  terms: z.literal(true, 'Tick the box so we can reply'),
})
type Answers = z.input<typeof schema>

export function WholeForm() {
  const { register, control, handleSubmit, reset, setFocus, formState } = useForm<Answers>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    // The summary takes the keyboard instead, so people hear the whole list first.
    shouldFocusError: false,
    defaultValues: { name: '', email: '', area: '' },
  })
  const { errors, submitCount, isSubmitting } = formState
  const summary = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (submitCount) summary.current?.focus()
  }, [submitCount])
  const problems = (Object.keys(schema.shape) as (keyof Answers)[]).filter((key) => errors[key])

  return (
    <form
      noValidate
      className="grid w-full max-w-sm gap-5"
      onSubmit={handleSubmit(
        async () => {
          await new Promise((done) => setTimeout(done, 700))
          toast('Request sent', { detail: 'We answer within a day.' })
          reset()
        },
      )}
    >
      {submitCount > 0 && problems.length > 0 && (
        <div ref={summary} tabIndex={-1} role="group" aria-label="Problems in the form" className="rounded-lg bg-bad-fill p-4 text-bad">
          <p className="font-[600]">{problems.length === 1 ? 'One answer needs fixing' : `${problems.length} answers need fixing`}</p>
          <ul className="mt-1.5 grid gap-1">
            {problems.map((key) => (
              <li key={key}><button type="button" className="text-start underline underline-offset-3" onClick={() => setFocus(key)}>{errors[key]?.message}</button></li>
            ))}
          </ul>
        </div>
      )}
      <TextField label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <TextField label="Size of the room" inputMode="numeric" after="m²" className="max-w-40" error={errors.area?.message} {...register('area')} />
      <Controller
        control={control}
        name="room"
        render={({ field }) => (
          <div ref={(box) => field.ref({ focus: () => box?.querySelector<HTMLElement>('[role=radio]')?.focus() })} onBlur={field.onBlur}>
            <RadioPick label="Where will they go?" look="dots" error={errors.room?.message} options={[{ value: 'indoor', label: 'Indoors' }, { value: 'outdoor', label: 'Outdoors', note: 'We suggest tiles that stand up to sun and rain' }]} value={field.value} onChange={field.onChange} />
          </div>
        )}
      />
      <Controller
        control={control}
        name="terms"
        render={({ field }) => (
          <div ref={(box) => field.ref({ focus: () => box?.querySelector<HTMLElement>('[role=checkbox]')?.focus() })}>
            <Checkbox checked={!!field.value} onCheckedChange={field.onChange} aria-invalid={!!errors.terms} aria-describedby={errors.terms && 'terms-error'}>You may email me about this request</Checkbox>
            {errors.terms && <p id="terms-error" className="mt-1.5 text-[0.8125rem] text-bad">{errors.terms.message}</p>}
          </div>
        )}
      />
      <Button type="submit" size="large" busy={isSubmitting}>Ask for a quote</Button>
    </form>
  )
}

const rules = [
  { name: 'At least 10 characters', passes: (s: string) => s.length >= 10 },
  { name: 'A number', passes: (s: string) => /\d/.test(s) },
  { name: 'A capital letter', passes: (s: string) => /\p{Lu}/u.test(s) },
]

export function Password() {
  const [word, setWord] = useState('tiles2026')
  return (
    <div className="grid w-full max-w-xs gap-3">
      <TextField label="New password" type="text" autoComplete="off" value={word} onValueChange={setWord} />
      <ul className="grid gap-1.5">
        {rules.map((r) => {
          const done = r.passes(word)
          return (
            <li key={r.name} className={cx('flex items-center gap-2', done ? 'text-ink' : 'text-ink-2')}>
              {done ? <CheckCircleIcon weight="fill" size={18} aria-hidden className="text-good" /> : <CircleIcon size={18} aria-hidden />}
              {r.name}
              <span className="sr-only">{done ? ', done' : ', still needed'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** Stands in for a question to your server. */
const isFree = (name: string) => new Promise<boolean>((done) => setTimeout(() => done(name !== 'metadata'), 600))

export function Taken() {
  const [name, setName] = useState('')
  const [answer, setAnswer] = useState<{ name: string; free: boolean }>()
  useEffect(() => {
    if (!name) return
    let current = true
    // Waits for a pause in typing, and ignores answers that arrive too late.
    const timer = setTimeout(async () => {
      const free = await isFree(name)
      if (current) setAnswer({ name, free })
    }, 350)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [name])
  const known = !!name && answer?.name === name
  return (
    <TextField
      className="w-full max-w-xs"
      label="Shop address"
      autoComplete="off"
      value={name}
      onValueChange={(typed) => setName(typed.toLowerCase().replace(/[^a-z\d-]/g, ''))}
      hint={known ? `${name} is free` : name ? 'Checking…' : 'Letters, numbers and hyphens'}
      error={known && !answer?.free ? `${name} is taken. Try adding your city.` : undefined}
      after={<>{name && !known && <CircleNotchIcon aria-hidden className="animate-spin" />}{known && answer?.free && <CheckCircleIcon aria-hidden weight="fill" className="text-good" />}<span>.metadata.example</span></>}
    />
  )
}
