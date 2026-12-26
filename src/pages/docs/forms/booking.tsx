import { useRef, useState } from 'react'
import { today } from '@/demo/data'
import { longDate, weekday } from '@/lib/dates'
import { goToFirstProblem } from '@/lib/first-problem'
import { Button } from '@/ui/button'
import { Calendar } from '@/ui/calendar'
import { TextField } from '@/ui/field'
import { type Phone, PhoneField, readPhone } from '@/ui/phone-field'
import { RadioPick } from '@/ui/radio'
import { Stepper } from '@/ui/stepper'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Show what is free before asking who they are. Keep full times in view, so people see why they are missing. Your server must check the place again when they book.',
  examples: [{ show: 'Visit', title: 'A visit to the workshop', note: 'Choose a day to see its times. More people means fewer free times.', wide: true }],
}

/** Places left at each time. Ask your own server for these. */
function placesLeft(day: string) {
  const busy = Number(day.slice(8))
  return ['10:00', '11:30', '14:00', '15:30'].map((time, i) => ({ time, left: (busy * (i + 2)) % 7 }))
}
const closed = (day: string) => weekday(day) > 4 || day === '2026-12-25' || day === '2027-01-01'

export function Visit() {
  const form = useRef<HTMLFormElement>(null)
  const [people, setPeople] = useState(2)
  const [day, setDay] = useState('2026-12-30')
  const [time, setTime] = useState<string>()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState<Phone>({ country: 'MY', number: '' })
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)

  const times = placesLeft(day)
  // A time that no longer fits everyone is not kept.
  const chosen = times.find((t) => t.time === time && t.left >= people)?.time
  const missing = {
    time: chosen ? undefined : 'Choose a time',
    name: name.trim() ? undefined : 'Enter a name',
    phone: readPhone(phone) ? undefined : 'Enter a number we can call if we have to cancel',
  }

  const book = () => {
    setTried(true)
    if (Object.values(missing).some(Boolean)) return goToFirstProblem(form.current)
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      setTried(false)
      setTime(undefined)
      toast('Visit booked', { detail: `${longDate(day)} at ${chosen}, for ${people}.` })
    }, 800)
  }

  return (
    <form
      ref={form}
      noValidate
      className="mx-auto grid max-w-3xl gap-x-12 gap-y-8 md:grid-cols-[auto_minmax(0,1fr)]"
      onSubmit={(e) => {
        e.preventDefault()
        book()
      }}
    >
      <div className="grid content-start justify-items-start gap-6">
        <Stepper label="People" max={6} value={people} onChange={setPeople} />
        <Calendar label="Day of the visit" today={today} min={today} max="2027-02-28" closed={closed} value={{ from: day, to: day }} onPick={setDay} />
      </div>
      <div className="grid content-start gap-5">
        <h3 className="text-lg font-[560]">{longDate(day)}</h3>
        <RadioPick
          label="Time"
          look="chips"
          value={chosen}
          onChange={setTime}
          error={tried ? missing.time : undefined}
          options={times.map((t) => ({ value: t.time, label: t.left >= people ? t.time : `${t.time}, full`, disabled: t.left < people }))}
        />
        <TextField label="Name" autoComplete="name" value={name} onValueChange={setName} error={tried ? missing.name : undefined} />
        <PhoneField label="Phone" value={phone} onChange={setPhone} error={tried ? missing.phone : undefined} />
        <Button type="submit" size="large" busy={busy} className="mt-1">{chosen ? `Book ${chosen} for ${people}` : 'Book a visit'}</Button>
        <p className="text-ink-2">Free, and about an hour. You can cancel until the evening before.</p>
      </div>
    </form>
  )
}
