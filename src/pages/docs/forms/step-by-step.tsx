import { useEffect, useRef, useState } from 'react'
import { today } from '@/demo/data'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { longDate, weekday } from '@/lib/dates'
import { price } from '@/lib/format'
import { Button } from '@/ui/button'
import { DateField } from '@/ui/date-field'
import { TextField } from '@/ui/field'
import { Steps } from '@/ui/progress'
import { RadioPick } from '@/ui/radio'
import { SearchPick } from '@/ui/search-pick'
import { Stepper } from '@/ui/stepper'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it when a long form falls into clear parts, or when an answer changes what comes next. For fewer than about six fields, keep one page.',
  examples: [
    { show: 'NewOrder', title: 'A new order', note: 'Each step is checked before the next. Going back keeps every answer.', wide: true },
    { show: 'DownThePage', title: 'Down the page', note: 'Finished steps fold up and can be opened again.' },
    { show: 'OnlySteps', title: 'Only the steps', note: 'To show how far along something is.' },
  ],
  keys: [[['Enter'], 'Goes on to the next step'], [['Tab'], 'Moves through the fields, then Back and Continue']],
}

const start = { customer: '', email: '', tile: 'alfama' as TileId, boxes: 4, way: 'truck', day: undefined as string | undefined }
type Answers = typeof start
type Problems = Partial<Record<keyof Answers, string>>

const steps = ['Customer', 'Tiles', 'Delivery', 'Check']
const headings = ['Who is it for?', 'What are they buying?', 'When should it arrive?', 'Is everything right?']

function problemsIn(step: number, a: Answers): Problems {
  if (step === 0) return { customer: a.customer.trim() ? undefined : 'Enter a name', email: /^\S+@\S+\.\S+$/.test(a.email) ? undefined : 'Enter an email address, for the invoice' }
  if (step === 2) return { day: a.day ? undefined : 'Choose a day' }
  return {}
}

export function NewOrder() {
  const [at, setAt] = useState(0)
  const [answers, setAnswers] = useState(start)
  const [problems, setProblems] = useState<Problems>({})
  const [busy, setBusy] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const moved = useRef(false)

  const set = (part: Partial<Answers>) => {
    setAnswers((a) => ({ ...a, ...part }))
    setProblems({})
  }
  const go = (to: number) => {
    moved.current = true
    setProblems({})
    setAt(to)
  }
  // Tells screen reader users that the page has changed, and starts the keyboard at the top of it.
  useEffect(() => {
    if (moved.current) heading.current?.focus()
  }, [at])

  const next = () => {
    const found = problemsIn(at, answers)
    setProblems(found)
    if (Object.values(found).some(Boolean)) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('input[aria-invalid=true]')?.focus())
      return
    }
    if (at < 3) return go(at + 1)
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      toast('Order placed', { detail: `The invoice goes to ${answers.email}.` })
      setAnswers(start)
      go(0)
    }, 900)
  }

  const { customer, email, tile, boxes, way, day } = answers
  const delivery = way === 'truck' ? 40 : 0
  const total = boxes * 25 * tiles[tile].price + delivery
  const review: [name: string, value: string, step: number][] = [
    ['Customer', `${customer}, ${email}`, 0],
    ['Tiles', `${boxes * 25} ${tiles[tile].name}`, 1],
    [way === 'truck' ? 'Deliver on' : 'Collect on', day ? longDate(day) : '', 2],
  ]

  return (
    <form
      ref={form}
      noValidate
      className="mx-auto grid max-w-lg gap-8"
      onSubmit={(e) => {
        e.preventDefault()
        next()
      }}
    >
      <Steps label="New order" steps={steps} at={at} />
      <div className="grid min-h-72 content-start gap-5">
        <h3 ref={heading} tabIndex={-1} className="text-xl font-[540] tracking-tight outline-none">{headings[at]}</h3>
        {at === 0 && (
          <>
            <TextField label="Name" autoComplete="off" error={problems.customer} value={customer} onValueChange={(v) => set({ customer: v })} />
            <TextField label="Email" type="email" autoComplete="off" error={problems.email} value={email} onValueChange={(v) => set({ email: v })} />
          </>
        )}
        {at === 1 && (
          <>
            <SearchPick label="Tile" options={tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={20} className="rounded-xs" /> }))} value={tile} onChange={(v) => v && set({ tile: v as TileId })} />
            <Stepper label="Boxes" hint="25 tiles in each" value={boxes} onChange={(v) => set({ boxes: v })} />
          </>
        )}
        {at === 2 && (
          <>
            <RadioPick label="How" look="dots" value={way} onChange={(v) => set({ way: v })} options={[{ value: 'truck', label: 'Deliver it, €40' }, { value: 'shop', label: 'Collect from Porto, free' }]} />
            <DateField className="max-w-60" label="Day" hint="Monday to Friday, from 28 December" today={today} min="2026-12-28" closed={(d) => weekday(d) > 4} closedNote="Choose a day from Monday to Friday" error={problems.day} value={day} onChange={(v) => set({ day: v })} />
          </>
        )}
        {at === 3 && (
          <dl className="divide-y divide-line">
            {review.map(([name, value, step]) => (
              <div key={name} className="flex items-start justify-between gap-4 py-3">
                <div className="min-w-0">
                  <dt className="text-ink-2">{name}</dt>
                  <dd className="break-words font-[560]">{value}</dd>
                </div>
                <dd><Button look="quiet" size="small" aria-label={`Change ${name.toLowerCase()}`} onClick={() => go(step)}>Change</Button></dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 py-3 text-lg font-[560]"><dt>Total</dt><dd>{price(total)}</dd></div>
          </dl>
        )}
      </div>
      <div className="flex justify-between gap-3">
        {at > 0 ? <Button look="secondary" disabled={busy} onClick={() => go(at - 1)}>Back</Button> : <span />}
        <Button type="submit" busy={busy}>{at === 3 ? 'Place order' : 'Continue'}</Button>
      </div>
    </form>
  )
}

export function DownThePage() {
  const [at, setAt] = useState(1)
  const parts = [
    { name: 'Measure the room', words: '3.2 by 2.4 m' },
    { name: 'Choose the tile', words: 'Alfama arc, 13 boxes' },
    { name: 'Pick a day', words: 'Tuesday 29 December' },
  ]
  return (
    <ol className="w-full max-w-sm divide-y divide-line">
      {parts.map((p, i) => (
        <li key={p.name} className="py-3.5">
          <div className="flex items-center justify-between gap-4">
            <p aria-current={i === at ? 'step' : undefined} className={i > at ? 'text-ink-3' : 'font-[560]'}>{i + 1}. {p.name}</p>
            {i < at && <Button look="quiet" size="small" aria-label={`Change: ${p.name}`} onClick={() => setAt(i)}>Change</Button>}
          </div>
          {i < at && <p className="text-ink-2">{p.words}</p>}
          {i === at && <div className="mt-2 grid justify-items-start gap-3"><p>{p.words}</p><Button size="small" onClick={() => setAt(i + 1)}>{i === 2 ? 'Finish' : 'Looks right'}</Button></div>}
        </li>
      ))}
      {at === 3 && <li role="status" className="py-3.5 font-[560]">All set. We will call you the day before.</li>}
    </ol>
  )
}

export function OnlySteps() {
  return <div className="w-full max-w-lg"><Steps label="Order 48213" steps={['Ordered', 'Fired', 'Packed', 'Delivered']} at={2} /></div>
}
